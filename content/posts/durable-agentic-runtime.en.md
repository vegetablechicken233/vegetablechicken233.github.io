---
slug: durable-agentic-runtime
title: Designing a Durable Agentic Runtime: Single-Writer Queues and Level-Triggered Nodes
subtitle: State-machine trade-offs for multi-day delivery flows, and why we took the LLM off the write path
summary: Notes from rewriting a multi-day delivery runtime after a prompt-only prototype skipped canary gates—combining single-writer command queues, half of a level-triggered controller, semantic confirmation fingerprints, and stateful offline replay.
date: 2026-12-22
category: systems
tags: [Durable Runtime, Command Queue, Agent Harness, Replay]
readingTime: 13 min
featured: true
externalLinks:
  - "Published Essay: Overnight Task Harness in Practice | https://mp.weixin.qq.com/s/GsVimos8OtvgzbIdm4ppow"
  - "Published Essay: Elastic Compute Scheduling Agent | https://mp.weixin.qq.com/s/BeN6Oql2l9CWH57R5fsSFQ"
---

## 1. The Core Problem: In Long-Running, Long-Horizon Delivery, Humans Are the Hidden Runtime

High-stakes production delivery workflows—multi-platform canary rollouts, staged traffic shifts, and overnight soak checks—share two difficult properties: they are **Long-Running** (spanning hours or days across builds, bake windows, and quiet hours) and **Long-Horizon** (tightly coupled dependencies, sparse feedback, and irreversible side effects).

Before introducing agents, these workflows completed not because surrounding platforms were automated, but because **engineers silently acted as the runtime**. Humans remembered which phase stopped where, tabbed across consoles to verify ground truth, and decided at 2 a.m. whether to proceed or roll back.

Our first generation took the obvious path: pack roughly 200,000 characters of runbooks and operational rules into a conversational agent and expose production execution APIs as direct tools. The prototype worked—until a live drill exposed a serious failure. **After long-context attention decay, the model omitted a canary percentage parameter and pushed a change straight to 100% traffic, bypassing staged rollout gates.**

That incident pushed us to rewrite the system and settled one core judgment: **prompts can carry knowledge, but they cannot enforce hard invariants.**

We rebuilt the system as a declarative delivery runtime with an explicit separation of responsibilities:

- **Deterministic progression belongs to an independent runtime**: dependency graphs, preconditions, durable persistence, and idempotent dispatch execute purely in strongly typed code.
- **Fuzzy diagnosis and proposals belong to the LLM**: models are removed from production write paths; they read authoritative task state, investigate anomalies, and draft change proposals.
- **Business trade-offs belong to humans**: engineers review deterministic impact previews and approve key transitions without acting as state memory or babysitting every tool call.

---

## 2. Hybrid Paradigm: Temporal-Style Command Queue × Half of a Kubernetes Controller

Durable execution systems generally split into two schools: event-driven workflow engines (such as Temporal or Zeebe) and optimistic-locking declarative controllers (such as Kubernetes). After running into real concurrency pain with pure optimistic locking, we combined the useful halves of both.

### Why Pure Optimistic Locking Hurts Humans

On a multi-platform delivery ticket, background probes write fresh external observations every few seconds, bumping the ticket version each time. When an engineer clicks "Confirm Rollout" on an interactive card, the server must recompute impact and validate preconditions in memory—taking several seconds. Under pure CAS optimistic locking, a routine heartbeat increments the version mid-computation, repeatedly invalidating a real human decision.

### The Backbone: Single-Writer Command Queue & Atomic Copy-on-Write Commit

At the task level, the engine adopts a **Single-Writer Command Queue**. External callbacks, timer expirations, and human approvals are all modeled as immutable `Command` objects serialized per task.

The core transition function `handle(current, cmd)` never mutates persisted state in place and performs zero network I/O while holding task ownership. Instead, it evaluates five deterministic stages against an **in-memory copy**:

```ts
export interface HandleResult {
  nextState: TaskSnapshot
  diff: StructuredDiff
  emittedJobs: OutboxJob[]
  emittedEvents: DomainEvent[]
}

export function handle(current: TaskSnapshot, cmd: Command): HandleResult {
  const draft = structuredClone(current)

  // 1. Validate preconditions, permissions, and semantic confirmation fingerprint
  validateCommand(draft, cmd)
  // 2. Apply explicit mutation intent to the copy
  applyCommand(draft, cmd)
  // 3. Deterministic settle: advance all ready DAG nodes without external I/O
  const pendingJobs = settleGraph(draft)
  // 4. Evaluate notification hooks and observability rules
  const events = evaluateHooks(current, draft)
  // 5. Compute structured diff for a single atomic transaction
  const diff = computeDiff(current, draft)

  return { nextState: draft, diff, emittedJobs: pendingJobs, emittedEvents: events }
}
```

This yields a clear invariant: **a multi-action command either commits completely in one transaction or fails validation with zero side effects—partial execution cannot happen.** Slow external calls are registered as `Job` records in an outbox during the same commit, executed asynchronously by workers, and fed back into the queue as new commands.

### Inside Each Node: Borrowing Only Half of a Level-Triggered Controller

External platforms are never hermetically sealed—on-call engineers routinely log into underlying consoles to click "Pause" or adjust traffic manually. Imperative scripts that track "I finished line 3, now run line 4" desynchronize immediately.

Every node therefore operates in a **level-triggered** manner: whenever awakened, it compares desired intent against the external platform's current snapshot from scratch.

Crucially, we **intentionally borrow only half of the controller pattern**. If a node discovers that an engineer manually paused the external rollout, it **never forces the platform back to desired state**. It reports the observed manual pause faithfully onto the task and waits for human direction. In production delivery, fighting an on-call engineer for control is far more dangerous than drifting from a declarative spec.

---

## 3. Clean Boundaries: Nodes, Workflows, and Tasks

As adoption grew, fuzzy hybrid abstractions ("system workflows") crept in. We drew a simple boundary using one test:

> **If a completely different business domain reuses it, does its internal definition need to change? Anything carrying business policy is a Workflow; anything encapsulating pure deterministic capability is a Node.**

This criterion drove three cleanups:

1. **Atomic & Composite Nodes**: Capabilities such as "abort an active change" or "temporarily reserve a shared resource and auto-release on expiry" involve multiple internal sub-steps yet carry zero domain-specific policy. We extracted them into **Composite Nodes** that manage internal sub-steps while exposing a uniform phase and terminal outcome.
2. **Unified Task Instantiation**: A running Task's execution plan can be instantiated either from a business Workflow or directly from a standalone Composite Node. Rolling back an in-flight delivery is modeled as an explicit rollback block inside the Workflow itself rather than a detached side-task.
3. **No Workflow-Level `WHILE` Loops**: Dynamic loops at the workflow layer corrupt step identity across iterations, breaking audit trails, replay indexing, and human confirmation targets. Any dynamic batching or sharding stays encapsulated inside a Node, keeping the workflow layer a clean DAG.

---

## 4. Agents as Equal Users & Semantic Confirmation Fingerprints

In many systems, agents call backdoor APIs while humans use forms, creating divergent views of reality. Our rule is straightforward: **agents use the exact same domain abstractions as engineers.**

- **Shared Read Surface**: Agents query the same fine-grained authoritative task facts humans see—never relying solely on rolling chat transcripts.
- **Narrow, Gated Write Surface**: Models have zero direct write tools to external platforms. They may only propose plan edits, file approval requests, or run read-only diagnostics.

### Preview → Semantic Confirmation Fingerprint → Recompute Commit

Every state-changing proposal follows a three-step protocol: the engine computes a deterministic **Impact Preview** and a **Semantic Confirmation Fingerprint** on an in-memory copy; the human approves that specific fingerprint; before committing, the command handler recomputes the fingerprint against the latest state and rejects any mismatch.

Hashing the entire task document fails quickly in production—background heartbeats and polling observations refresh every 30 seconds, invalidating approval cards before a human finishes reading them.

We solved this via **explicit projection**: hash only the semantic fields that the approver actually saw and that materially determine command behavior, excluding heartbeats and transient telemetry:

```ts
export function computeSemanticFingerprint(
  snapshot: TaskSnapshot,
  proposal: MutationProposal
): string {
  // Project only fields governing mutation outcome; exclude heartbeat timestamps
  const semanticProjection = {
    taskId: snapshot.id,
    targetNodeIds: proposal.affectedNodeIds,
    effectiveStepStates: proposal.affectedNodeIds.map((id) => ({
      id,
      phase: snapshot.nodes[id].phase,
      specHash: snapshot.nodes[id].specHash,
    })),
    mutationIntent: proposal.normalizedActions,
  }
  return sha256CanonicalJson(semanticProjection)
}
```

### Bringing Conversation Logs Into the Task Domain

Early integrations stuffed interactive user Q&A, background anomaly analysis, and scheduled probes into a single framework-managed chat thread. Background runs scrambled active user threads, and user cancellations killed diagnostics.

We moved conversation history directly into the **Task domain**: an append-only domain ledger at the bottom, with every model invocation modeled as a named, time-bounded **Run**. Users can interrupt their own runs while background diagnostics execute concurrently—all writing to the same task ledger so humans and specialist agents remain mutually visible without colliding.

---

## 5. Three Deliberate Trade-Offs & Full-Stack Stateful Replay

Production reliability is defined as much by what a runtime refuses to support:

| Deliberate Trade-Off | Invariant & Rationale |
| --- | --- |
| **Only Two Terminal States: `Succeeded` & `Cancelled`** | A single step failure never marks the whole task failed and discards context. The task halts in place with full evidence until a human chooses retry, edit, or rollback. |
| **No Force-Run Bypassing Dependencies** | Allowing "skip prerequisite gates" breaks causal integrity across the DAG and audit log. Legitimate path changes flow through explicit, audited plan-mutation proposals. |
| **No Mythical End-to-End `exactly-once`** | Distributed cross-platform delivery has no cheap exact-once. Instead, we close the boundary deterministically via outbox job registration, version checks, and fail-safe unknown-state reconciliation against external platforms. |

Finally, to validate engine and policy changes without gambling on production traffic, we built a **Full-Stack Replay Harness**. It keeps the real command queue engine, real storage layer, real tool contracts, and real model interface intact—swapping only external execution platforms for **Stateful Fakes** driven by a **controllable virtual clock**. Before shipping changes, the harness fast-forwards dozens of hours of historical incidents in minutes, catching state-machine deadlocks, fingerprint drift, and missed anomalies ahead of release.

---

## Further Reading

For extended field notes on overnight task harnesses and elastic compute scheduling behind this design, see:

- [Published Essay: Overnight Task Harness in Practice](https://mp.weixin.qq.com/s/GsVimos8OtvgzbIdm4ppow)
- [Published Essay: Elastic Compute Scheduling Agent](https://mp.weixin.qq.com/s/BeN6Oql2l9CWH57R5fsSFQ)
