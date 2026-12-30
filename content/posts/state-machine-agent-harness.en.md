---
slug: state-machine-agent-harness
title: Building a State-Machine-Based Agent Harness in Production
subtitle: Hexagonal clean core, derived state machines, outbox reliability, and deterministic tool boundaries for long-running collaboration services
summary: Why multi-day, multi-actor, side-effect-heavy collaboration services cannot be built with skills alone, and how to keep them reliable using a hexagonal clean core, a derived state machine, transactional outbox writes, and deterministic agent tool boundaries.
date: 2026-12-08
category: systems
tags: [Agent Harness, Derived FSM, Clean Architecture, Outbox]
readingTime: 13 min
featured: false
---

## 1. Why "Agent + Skills" Alone Breaks Down for Background Services

As coding and chat agents with skill plugins mature, a recurring question comes up in engineering teams: if a general agent can read markdown instructions and invoke tools, why build a dedicated backend service for an operational assistant at all? Why not ship a folder of skill files and call it done?

Looking at how these systems actually run makes the gap obvious. **Skill frameworks are built for synchronous, human-in-the-chat interaction. In a multi-day, multi-actor engineering collaboration service, more than 90% of real progress happens when nobody is talking to the bot.**

Consider an automated engineering review and incident follow-up service. It polls upstream trackers on a schedule, sends confirmation cards to owners, groups items into review batches, creates group chats and calendar invites, enforces preparation deadlines, bumps overdue items to later batches, runs document quality checks, and archives closed records. A single case often lives for days or weeks.

Putting the two models side by side shows they operate on different architectural layers:

| Dimension | Skill / Conversational Framework | Long-Running Collaboration Service |
| --- | --- | --- |
| **Trigger model** | Online user prompt, synchronous request-response | Cron schedules, external webhooks, delayed wakeups |
| **State lifetime** | Bounded by a single conversation window | Multi-day or multi-week durable state across restarts |
| **Concurrency & auth** | Single user, single session | Multi-tenant concurrency, per-user OAuth tokens, distributed locks |
| **Side effects** | Best-effort tool calls with no transaction boundary | Irreversible external writes requiring at-least-once delivery and idempotency |
| **Decision authority** | LLM steers control flow and tool choices | LLM proposes or judges narrow semantics while deterministic code disposes |

Even at `temperature = 0`, production LLMs are not bit-level deterministic due to batching and floating-point accumulation order. Putting deadline checks, deduplication windows, batch transitions, and authorization inside prompts makes behavior slow, expensive, untestable, and impossible to roll out gradually. Editing a skill file becomes an unguarded global deployment.

The clean boundary is straightforward. **The outer system is a deterministic backend service owning state transitions, scheduling, concurrency, and reliable delivery. Skills live strictly inside the conversational sub-module where users chat with the bot.**

---

## 2. Hexagonal Clean Core and Automated Dependency Guards

Operational agent services face rapid churn at their edges: chat card schemas change, upstream APIs evolve, persistence mappings shift, and agent runtimes themselves get replaced. If business invariants tangle directly with web controllers, ORM annotations, and AI SDK classes, every peripheral upgrade threatens the core state machine.

The service is structured as a four-layer unidirectional hexagonal core:

```
adapter        (Cron triggers / Card callbacks / Agent tool facade / HTTP)
   │
   ▼
application    (Use cases / Unit of Work / Outbox submission & hooks)
   │
   ▼
domain         (Pure aggregates / Derived FSM / Policies / Domain events) ◀── Zero framework deps
   ▲
   │ (Port interfaces)
infrastructure (DB adapters / Distributed locks / Platform gateways / LLM clients)
```

An architecture diagram alone erodes within weeks under delivery pressure. Automated architecture tests in CI enforce the boundaries across three hard rules:

1. **Zero framework dependencies in `domain`**: No web frameworks, persistence annotations, JSON tree types, or references to outer layers. The architecture test strips comments and scans imports line by line so aggregates, policies, and state rules stay pure objects.
2. **Dumb persistence documents**: Stored records carry fields only. They cannot declare lifecycle methods such as `getPhase()` or `markDone()`. Bidirectional mapping between domain aggregates and stored documents stays isolated inside explicit mappers in `infrastructure`.
3. **Banned catch-all package names**: Generic names such as `service`, `model`, `controller`, and `infra` are explicitly forbidden in CI, forcing every new class into a clear architectural role.

When the underlying agent execution framework was later replaced completely, `domain` and `application` required almost no edits. All churn stayed contained inside `adapter` and `infrastructure`.

---

## 3. Derived State Machine: Eliminating State Drift by Construction

A classic source of workflow bugs is persisting two coupled representations of truth: factual fields (whether an owner confirmed, whether a presenter was assigned, whether the review closed) alongside a cached `status` enum column. One missed update path or concurrent overwrite leaves a record stranded in a phantom state where the facts say done while the status says pending.

In this service, the core lifecycle `NEW → READY → IN_REVIEW → DONE` is **deliberately never persisted**. Storage holds only objective facts. Every time an aggregate loads or mutates, a pure priority function derives the phase on demand:

```java
public enum FlowStatus { NEW, READY, IN_REVIEW, DONE }

public FlowStatus resolvePhase(CaseFacts facts) {
    if (facts.isDone()) {
        return FlowStatus.DONE;
    }
    boolean ready = hasText(facts.owner()) && hasText(facts.preGrading());
    if (ready && hasText(facts.presenter())) {
        return FlowStatus.IN_REVIEW;
    }
    if (ready) {
        return FlowStatus.READY;
    }
    return FlowStatus.NEW;
}
```

Four deliberate choices sit inside those fifteen lines:

1. **Illegal states are unrepresentable**: Every possible combination of fact fields resolves deterministically to a valid phase. Split-brain states between facts and cached enums cannot exist.
2. **Actions imply confirmation without extra booleans**: Instead of storing a separate `ownerConfirmed` flag, confirmation is derived directly from `preGrading` being non-empty because only the owner can submit that assessment on the confirmation card.
3. **Strict refinement resets stale partial state**: `IN_REVIEW` strictly refines `READY`. If an upstream sync clears the owner or assessment, a leftover `presenter` field automatically falls back to `NEW`, forcing full preparation rather than advancing with broken prerequisites.
4. **Disputes and document quality stay decoupled from lifecycle completion**: Ownership disputes are modeled independently. Likewise, once the review meeting ends, the case moves to `DONE` while document quality status stays an independent computed dimension. Tightening quality rubrics months later never reopens already archived cases.

Because the phase is derived, **the transition audit log becomes purely append-only**. Before and after committing a command, the application layer compares the resolved phase against the last recorded phase and appends an immutable transition entry whenever it changes. Legal transitions are enforced jointly by the priority function and targeted action guards (such as restricting reopen to cases closed by upstream sync).

The same discipline governs batch lifecycles (`COLLECTING → PREPARING → ORGANIZING → REVIEWING → DONE`), removing transitional pseudo-states like `RESCHEDULING`. Rescheduling is a command paired with an async side effect, not a sticky state that can strand a batch mid-flight.

---

## 4. Reliable Write Paths Without Multi-Document Transactions

Clean domain code still fails under multi-instance concurrency and flaky downstream networks. Rather than relying on heavy multi-document database transactions, this architecture secures the write path through strict write ordering, a transactional outbox, and two production hardening fixes learned from real outages.

### 4.1 Sorted Locks, Three-Step Write Order, and Transactional Outbox

Every domain mutation passes through a single gateway, `AggregateUnitOfWork.execute`, built from four pieces:

1. **Sorted distributed locks**: Mutations often touch both a case and its parent batch. Acquiring aggregate locks in lexicographical key order prevents deadlocks across concurrent workers. Locks hold a 30-second TTL renewed every 10 seconds by a watchdog.
2. **Strict three-step write order inside the lock**: Without multi-document transactions, a crash can occur between any two writes. The write sequence is fixed: persist immutable domain events first, persist the updated aggregate second, and persist async outbox tasks third. The trade-off is deliberate. **Crashing after events are written may trigger an idempotent duplicate downstream dispatch, whereas updating the aggregate before writing events risks losing domain events permanently.**
3. **Snapshot-diff event generation**: Domain events are computed automatically by diffing the pre-mutation and post-mutation aggregate snapshots, carrying monotonic sequence numbers and a shared `causationId` to trace full causal chains.
4. **First dispatch outside the lock with scheduled recovery**: Holding the lock covers database durability only. The initial dispatch attempt runs after releasing the lock so slow external calls never block other writers. If that first attempt fails, a scheduled retry worker picks it up with backoff.

Every external action (creating chats, inviting members, booking meetings, generating docs, posting cards, running LLM quality checks, or dispatching domain events) enters the outbox as a strongly typed `SideEffectTask`. Four safeguards protect execution:

- **Dual deduplication gates**: Storage enforces both a sparse unique `idempotency_key` (capturing business equivalence, such as one meeting per batch window) and a partial unique `reservation_key` ensuring at most one active in-flight task per target at a time.
- **CAS lease fencing**: Claiming a task stamps the worker ID and a 10-minute lease. Writing back completion requires `status = RUNNING`, the same worker ID, and the exact lease timestamp to match. A worker waking from a long GC pause cannot overwrite progress made by a new worker.
- **Per-aggregate serial buckets with cross-bucket rate limits**: Workers partition pending tasks by `(aggregateType, aggregateId)` and run each bucket serially in sequence order, preserving implicit ordering such as creating a chat before adding members. Across buckets, a semaphore caps concurrency to match external API quotas. Critically, the batch wait timeout (8 minutes) is strictly shorter than the 10-minute lease so an in-flight handler is never prematurely reclaimed while still finishing.
- **Fill-if-empty completion callbacks**: When a task finishes and writes back external IDs (chat ID, meeting link, document URL), handlers update empty fields only, preventing late retries from clobbering newer state. Transient human contention (`SESSION_BUSY`) uses its own 2-hour wall-clock retry window without consuming real failure retries.

External HTTP clients never perform inline retries. They execute once, classify errors (`AUTH_FAILED`, `RATE_LIMITED`, retryable 5xx/timeout), and leave all backoff to the outbox. Write endpoints require explicit success acknowledgments so ambiguous responses are never silently misread as clean failures.

### 4.2 Two Hardening Fixes From Real Worker Hangs

Before reaching steady state, the service hit several incidents where background scheduled threads hung indefinitely and stalled the cluster for hours. Thread dumps exposed two gaps that unit tests rarely catch:

**Isolated hard DNS timeouts.** Under container network jitter, blocking standard-library DNS resolution (`InetAddress.getAllByName`) ignores HTTP client call timeouts and does not respond to thread interruption because no socket exists yet. The fix wraps network egress with a custom `TimeoutDns` running lookups on a bounded elastic pool (not a fixed pool, which fills up and deadlocks globally) with a hard 8-second cutoff and a cap of 4 in-flight lookups per hostname so one stalled domain never starves other integrations.

**Per-task execution budgets and a counterintuitive lesson.** Every scheduled job runs under a single-flight budget guard that tracks active jobs in memory, dumps full thread stacks on timeout for diagnosis, and interrupts stuck runs. One subtle pitfall: never rely on `Future.isDone()` to decide whether a previous run has exited, because `cancel()` flips `isDone()` to `true` immediately even while the underlying thread remains blocked.

More importantly, operations taught a counterintuitive rule on budgets. In one incident, raising the outbox retry job's budget from 15 minutes to 45 minutes "to be safe" only worsened the outage. **Generous timeouts do not make a service safer. During downstream degradation, oversized budgets multiply the blast radius of a cluster stall.** Budgets should tightly wrap real execution duration, reserving longer windows strictly for heavy batch LLM checks or full syncs.

---

## 5. Deterministic Agent Tooling and Dual-Track Evaluation

With a clean state machine and reliable outbox in place, the final piece is integrating LLMs without surrendering control. Models appear in two bounded places: the conversational chat assistant and an offline document quality pipeline. Both follow one rule: **the LLM proposes or classifies narrow semantics, and deterministic code validates, authorizes, and commits.**

### 5.1 Non-Forgeable Identity, 3D Dynamic RBAC, and Self-Explaining Views

Rather than exposing raw backend endpoints as loose function calls, the chat agent talks to a dedicated domain tool facade enforcing three guarantees:

**Explicit, non-forgeable identity propagation.** Streaming agent runtimes built on reactive pipelines hop threads constantly, causing `ThreadLocal` identity state to vanish or bleed across users. Tools are forbidden from reading thread locals. Instead, an outer execution policy injects gateway-verified caller metadata into an immutable `ToolContext`, which every tool resolves into a `CallerIdentity`. The LLM never touches credentials and has no parameter field capable of spoofing another user.

**Unified `{ op, args }` contract and 3D dynamic RBAC.** Instead of listing dozens of flat tool schemas every turn, tools expose a compact `{ op, args }` interface with per-operation documentation loaded lazily through skills. The tool boundary normalizes arguments (camelCase to snake_case, singular/plural alignment, scalar coercion) before domain validation. Every operation registers a dynamic permission rule `f(role, op, status)` across four tiers:

```ts
type OpTier = 'READ' | 'CONTEXT_FREE' | 'WRITE' | 'SYSTEM_ONLY'

export function authorize(
  caller: CallerIdentity,
  op: ToolOp,
  currentPhase: FlowStatus
): AuthDecision {
  const rule = PERMISSION_REGISTRY.get(op)
  if (!rule) {
    return AuthDecision.deny('UNREGISTERED_OP')
  }
  if (rule.tier === 'SYSTEM_ONLY' && caller.isAgent()) {
    return AuthDecision.deny('SYSTEM_ONLY_FORBIDDEN_FOR_AGENT')
  }
  return rule.allows(caller.role, currentPhase)
    ? AuthDecision.allow()
    : AuthDecision.deny(`OP_FORBIDDEN_IN_${currentPhase}`)
}
```

Unregistered operations fail closed by default, and `SYSTEM_ONLY` lifecycle transitions are unreachable to agents. Every write passes five layers of defense: prompt guidance, JSON Schema validation, argument normalization, domain state invariants, and dynamic RBAC with rate limits.

**Self-explaining Readable tool outputs.** Early versions packed dozens of behavioral rules into permanent system prompts, telling the model how to distinguish unconfirmed cases from active batches and archived records, or when not to send reminders. In long threads, distant prompt instructions fade. **Tool outputs, by contrast, enter immediate attention every time the model calls them.** Switching read tools from raw JSON dumps to self-explaining Readable views (stating query scope, separating unconfirmed, active, and archived records explicitly, and listing legal next actions right beside the data) cut misuse sharply.

### 5.2 Dual-Track LLM Predicates With Deterministic Code Closure

Document quality evaluation is another place where naive prompting fails quickly. Asking a model to assign a 0–100 score and decide pass/fail in one free-form prompt produces drifting scores and couples quality grading to compliance gates.

Document evaluation runs as a parallel pipeline outside the chat loop with four layers of deterministic control:

1. **Separate pass track and score track**: Track one evaluates minimum pass predicates against pass rules only and locks the result without seeing the stricter scoring rubric. Track two evaluates granular quality predicates for a 100-point rubric. Passing the bar with a modest score is an explicit, valid outcome.
2. **Models judge fixed predicates while code computes closure and final verdict**: The system defines over thirty bounded semantic predicates (such as whether root cause reaches code or config level, and whether follow-up actions are concrete commitments rather than vague suggestions). Models answer individual predicates with source quotes. Pure domain code runs implication closure (higher-tier facts automatically satisfy implied lower-tier facts so outputs cannot contradict themselves), computes final pass status, and sums rubric weights.
3. **Rule-based stub short-circuit and prompt-injection guard**: A deterministic detector scans newly created templates for placeholders such as `TBD` or empty sections. Fully blank drafts return "needs revision" without calling an LLM, and partially blank sections force their corresponding predicates to unsatisfied. Prompts also mark document content explicitly as untrusted data that cannot alter evaluation rules.
4. **Composite input fingerprints for rubric hot reloads**: Every evaluation stores a SHA-256 fingerprint over document content, caller metadata, active prompt templates from the configuration center, and effective model settings (excluding API keys). Matching fingerprints reuse cached results at zero cost. When the team updates evaluation criteria or swaps models in configuration, old fingerprints invalidate automatically and trigger targeted re-evaluation.

**Once an agent service runs across days, coordinates multiple people, and triggers irreversible external writes, its backbone has to be a distributed state-machine service first.** Locking boundaries into architecture tests, derived phases, write ordering, outbox leases, and dynamic permissions is what lets the model stay useful without expanding the blast radius of mistakes.
