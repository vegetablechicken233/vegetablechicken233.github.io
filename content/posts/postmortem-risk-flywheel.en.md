---
slug: postmortem-risk-flywheel
title: Closing the Loop Between Postmortems and Pre-Merge Risk Recall
subtitle: Notes on a dual-loop data flywheel, hexagonal clean core, derived state machine, and DDD agent tooling
summary: Most teams write postmortems but rarely turn past outages into pre-merge checks. This post covers connecting postmortem workflows and precedent risk recall through a pattern graph, along with a derived FSM, clean core, and 3D dynamic RBAC for agents.
date: 2026-12-08
category: systems
tags: [Data Flywheel, Clean Architecture, Derived FSM, DDD Tooling]
readingTime: 12 min
featured: false
---

## 1. The Dual-Loop Data Flywheel: Match Precedents, Never Invent Risks

Most engineering organizations have no shortage of postmortem documents or pre-release checklists. What they lack is a reliable loop that turns yesterday's production outage into today's pre-merge interception. Static wikis gather dust; conversely, asking an LLM to freely "find risks in this PRD" produces generic boilerplate that engineers quickly learn to ignore.

This system connects post-incident governance and pre-change risk interception into a single **dual-loop data flywheel**, hinged on an incremental pattern knowledge graph:

```
  [ Lower Loop: Autonomous Postmortem Orchestration ]
    Incident Tracking → Owner Confirmation → Batching → Dual-Track QC
                              │
                              ▼ (Verified Incident Facts)
  [ Center Hub: Incremental Pattern Knowledge Graph ]
    Deep Semantic Attribution · Literal Quote Verifier · Time × Specificity Decay
                              │
                              ▼ (High-Signal Precedent Recall)
  [ Upper Loop: Pre-Change Risk Recall Engine ]
    Multi-Channel Recall → Staged Heterogeneous Models → Code Diff Quote Check
```

### Lower Loop: Turning Unstructured Postmortems into Trusted Facts

The lower loop orchestrates the long-running workflow across incident tracking, owner/presenter confirmation, review batching, and **dual-track document quality control**:

- **LLMs evaluate fixed predicates only**: models judge bounded semantic predicates (e.g., whether root cause reaches code/config level, whether preventions are concrete), never inventing arbitrary scores.
- **Deterministic code closes pass/fail and scoring**: pure domain logic aggregates predicate states into pass status and scores, with fast rule-based fallbacks for stub drafts so compute is not wasted.
- **Input fingerprints drive automatic re-evaluation**: every QC result binds a hash of document content plus rubric version; tightening team standards automatically invalidates stale hashes and triggers targeted re-checks.

### Center Hub: Three Principles of the Pattern Knowledge Graph

Rather than letting LLMs fabricate speculative warnings, the graph enforces one core tenet: **match precedents, never invent generic risks.** Three code-enforced rules keep the graph sharp over time:

1. **No shallow keyword shortcuts for deep semantic matching**: true failure modes share structural concurrency, state-boundary, or config-coupling patterns even when surface terminology differs completely. Pre-filtering avoids dropping deep matches using cheap lexical heuristics.
2. **Programmatic literal evidence verification**: every cited incident quote or code snippet is verified character-by-character (with canonical normalization) by deterministic code against source records before storage or delivery. **Unverified citations are dropped outright**—LLMs never grade their own homework.
3. **Dynamic adjudication by time and specificity—never periodic rebuilds**: pattern confidence is continuously scored by real hit rate on newly arriving incidents (**time**) while automatically down-weighting overly broad "empty-basket" rules that match everything (**specificity**).

### Upper Loop: Pre-Merge Multi-Channel Risk Recall

Before design sign-off or code merge, the upper loop runs multi-channel precedent recall against the pattern graph using staged heterogeneous model routing (lightweight models for alignment, deep reasoning models for causal path analysis). Content-hash checkpointing ensures incremental edits recompute only changed slices, and every surfaced risk passes **programmatic Code Diff verification** linking exact modified lines to a real historical incident.

---

## 2. Hexagonal Clean Core & Reliable Write Path

To insulate domain invariants from fast-moving web frameworks, storage drivers, and AI SDK churn, the service follows a four-layer unidirectional **Hexagonal Architecture**:

```
adapter (HTTP / MQ / Agent Tools)
   │
   ▼
application (UseCases / Orchestration / Outbox)
   │
   ▼
domain (Pure Aggregates / Derived FSM / Domain Events)  ◀── Zero Framework Deps
   ▲
   │ (Port Interfaces)
infrastructure (DB / Distributed Lock / Model Gateway)
```

- **Zero-framework domain core**: `domain` imports zero web, ORM, or AI framework annotations—enforced by automated architecture tests in CI. Persistence documents remain dumb data structs mapped strictly inside `infrastructure`.
- **Three-step write order & Transactional Outbox without multi-document transactions**: write boundaries acquire sorted aggregate-level distributed locks (eliminating lock-ordering deadlocks) and execute a strict **three-step write sequence**:
  1. Persist immutable domain event first;
  2. Persist updated aggregate state second;
  3. Persist async dispatch record (Outbox) third.
  The failure contract is explicit: **idempotent duplicate dispatch on crash is acceptable; losing a committed domain event is not.**
- **Resilient outbox consumption**: consumers enforce dual deduplication (`idempotency_key` + `reservation_key`), CAS lease tokens to block stale workers after GC pauses from overwriting newer state, per-aggregate sharded serial execution, and cross-bucket rate limiting.

### Two Production Lessons Worth Keeping

1. **Custom hard DNS timeout**: under container network jitter, standard blocking DNS lookups bypassed HTTP read timeouts and froze entire worker pools. We added an isolated hard-timeout DNS breaker at the network egress layer.
2. **Per-task budget guardrails**: one counterintuitive operations lesson—**generous timeouts and retry budgets do not make an AI service safer; during downstream degradation they multiply cluster-wide blast radius.** Every task carries strict token, step, and wall-clock ceilings from entry.

---

## 3. Derived State Machine: Making Illegal States Unrepresentable

A common source of workflow bugs is storing both factual fields (e.g., owner confirmed, batch scheduled, archived timestamp) and a cached `status` enum column. One missed update or concurrent write leaves the record stranded in a phantom state.

Here, the core lifecycle `NEW → READY → IN_REVIEW → DONE` is **deliberately never persisted**. It is computed on demand from objective aggregate facts via a deterministic priority function:

```java
public ReviewStatus deriveStatus() {
    if (this.archivedAt != null) {
        return ReviewStatus.DONE;
    }
    if (this.batchId != null && this.scheduledAt != null) {
        return ReviewStatus.IN_REVIEW;
    }
    if (this.ownerConfirmed && this.presenterConfirmed && this.docDraftLinked) {
        return ReviewStatus.READY;
    }
    return ReviewStatus.NEW;
}
```

This yields three practical advantages:

1. **Zero state drift by construction**: inconsistent or illegal combinations cannot be represented in storage.
2. **Pure append-only audit trail**: comparing derived state before and after each command appends an immutable transition record automatically.
3. **Decoupled lifecycle vs. QC verdicts**: document quality scores evolve independently as rubrics tighten without retroactively mutating closed workflow terminals.

---

## 4. DDD Agent Tooling: Readable Outputs & 3D Dynamic RBAC

Rather than exposing raw CRUD endpoints as dozens of loose tool calls, we built a dedicated DDD Agent Facade enforcing **"LLM proposes, code disposes."**

### 1. Domain Facade & Five-Layer Defense in Depth

Tools converge on a unified `{ op, args }` contract with progressive disclosure, keeping argument normalization and invariant enforcement inside deterministic code across five layers: **Prompt guidance → JSON Schema → Input normalization → Domain state invariants → RBAC & rate limits**.

### 2. Self-Explaining Readable Outputs: Rules Travel With Data

Early iterations piled over a hundred prohibitions into permanent system prompts—such as distinguishing unconfirmed drafts from active and historical versions. In practice, whether an LLM obeys a distant prompt rule depends on fluctuating attention; **a tool return value, however, is guaranteed to enter immediate focus every time the tool runs.**

Query tools therefore return **self-explaining Readable views** that state the exact query scope, clearly separate unconfirmed instances from active and archived revisions, and attach legal next actions as explicit signposts right beside the data. Moving rules from static prompts onto dynamic data cut tool misuse significantly.

### 3. Non-Forgeable Identity & 3D Dynamic Permission Matrix

In reactive, streaming runtimes, `ThreadLocal` identity propagation leaks or vanishes across thread hops. Tools are forbidden from reading thread locals; framework interceptors explicitly inject an immutable `CallerContext` on every invocation.

Every tool operation must register a 3D permission rule `f(role, op, status)` categorized into `READ`, `CONTEXT_FREE`, `WRITE`, or `SYSTEM_ONLY`:

```ts
type OpTier = 'READ' | 'CONTEXT_FREE' | 'WRITE' | 'SYSTEM_ONLY'

export function authorize(caller: CallerContext, op: ToolOp, status: ReviewStatus): Decision {
  const rule = PERMISSION_MATRIX.get(op)
  // Deny-by-default for any unregistered operation
  if (!rule) return Decision.deny('UNREGISTERED_OP')
  // System-level lifecycle progression is closed to agents
  if (rule.tier === 'SYSTEM_ONLY' && caller.kind === 'AGENT') {
    return Decision.deny('SYSTEM_ONLY_FOR_RUNTIME')
  }
  return rule.predicate(caller.role, status)
    ? Decision.allow()
    : Decision.deny(`FORBIDDEN_IN_${status}`)
}
```

Unregistered operations fail closed by default, and `SYSTEM_ONLY` transitions remain unreachable to agents at the type and authorization layer—not merely discouraged in prose.
