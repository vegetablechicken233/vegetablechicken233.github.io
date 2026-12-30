---
slug: state-machine-agent-harness
title: Building a State-Machine-Based Agent Harness in Production
subtitle: Hexagonal clean core, derived state machines, outbox reliability, and deterministic tool boundaries for long-running collaboration services
summary: Why multi-day, multi-actor, side-effect-heavy collaboration services cannot be built with skills alone, and how a hexagonal clean core, derived state machine, transactional outbox, and deterministic agent tool boundaries keep production reliable.
date: 2026-12-08
category: systems
tags: [Agent Harness, Derived FSM, Clean Architecture, Outbox]
readingTime: 10 min
featured: false
---

:::fact-strip
- 90%+ | Real progress happens in headless cron, webhooks, and async recovery
- 0 Stored Enums | Core lifecycle status derives on demand from objective facts
- 8s DNS Guard | Bounded elastic DNS timeout capped at 4 in-flight lookups per host
- 8m < 10m | Batch wait ceiling stays strictly below worker lease to stop duplicate pickup
:::

## 1. Why "Agent + Skills" Alone Breaks Down for Background Services

Skill-driven agents excel at synchronous, human-in-the-chat interaction. Yet in a multi-day, multi-actor engineering collaboration service (polling upstream trackers, sending owner confirmation cards, batching reviews, booking chats and meetings, enforcing deadlines, and evaluating documents), over 90% of real progress happens when nobody is talking to the bot.

:::compare{verdict="The clean boundary is not service versus skills: an outer deterministic backend owns state, scheduling, concurrency, and reliable delivery, while the inner chat sub-module reuses skills on demand."}
::left{title="Skill / Chat Frameworks" badge="Human-in-the-Chat" tone="amber"}
- **Triggers**: Online user prompts with synchronous request-response
- **State lifetime**: Bounded by a single conversation context window
- **Concurrency & side effects**: Single-session focus with best-effort, non-transactional tool calls
- **Rollout risk**: Editing a prompt file ships globally with no unit tests or gradual rollout

::right{title="Long-Running Collaboration Service" badge="Headless Backend" tone="emerald"}
- **Triggers**: Cron schedules, external webhooks, and delayed wakeups
- **State lifetime**: Multi-day or multi-week durable state surviving restarts
- **Concurrency & side effects**: Per-user OAuth tokens, distributed locks, at-least-once idempotent delivery
- **Decision authority**: LLMs propose or classify narrow semantics while deterministic code commits
:::

Even at `temperature = 0`, production LLMs are not bit-level deterministic due to batching and floating-point accumulation order. Placing deadlines, deduplication windows, batch transitions, and authorization inside prompts sacrifices testability, cost control, and safe rollout.

---

## 2. Hexagonal Clean Core and Automated CI Dependency Guards

Edges of operational agent services churn rapidly: chat card schemas shift, upstream APIs change, and agent runtimes get replaced wholesale. To insulate business invariants from peripheral churn, the service enforces a four-layer unidirectional hexagonal core:

:::layers{direction="down" scale="Dependency Direction: Outer Layers Point Inward, Zero Frameworks in Domain"}
::layer{level="L1" title="adapter (Inbound Gateways)" tone="neutral"}
Hosts cron triggers, chat card callbacks, the agent tool facade, and HTTP controllers. Strictly parses payloads and delegates with zero domain logic.

::layer{level="L2" title="application (Use Cases & Unit of Work)" tone="signal"}
Coordinates use cases, the single write gateway `AggregateUnitOfWork`, outbox submission, and completion hooks.

::layer{level="L3" title="domain (Pure Domain Core)" tone="emerald" highlight=true}
Contains pure aggregates, the derived state machine, domain policies, and domain events. Zero framework dependencies, inverting all external needs through port interfaces.

::layer{level="L4" title="infrastructure (Adapters & Clients)" tone="amber"}
Implements persistence mappers, distributed locks, platform gateways, and LLM clients, absorbing all framework churn at the outer shell.
:::

Architecture diagrams erode quickly under deadline pressure. Automated architecture tests in CI enforce three hard rules:

:::checklist{title="Clean Core CI Architecture Guards"}
- [pass] Zero framework imports in `domain` | Line-by-line comment-stripped scans block web, ORM, JSON tree, and outer-layer imports
- [pass] Dumb persistence documents | Stored records hold fields only with no lifecycle methods, mapped explicitly inside `infrastructure`
- [fail] Banned catch-all package names | Blocks `service`, `model`, `controller`, and `infra` to force explicit layer placement
:::

When the underlying agent runtime was later replaced completely, `domain` and `application` required almost zero edits.

---

## 3. Derived State Machine: Eliminating State Drift by Construction

A recurring workflow failure comes from persisting both factual fields and a cached `status` enum column. Any callback that updates facts without syncing the enum, or any concurrent overwrite, leaves records stuck in phantom states.

In this service, `NEW → READY → IN_REVIEW → DONE` is **deliberately never persisted**. Storage holds objective facts only, and a pure priority function derives the phase on every load or mutation:

```mermaid
stateDiagram-v2
    [*] --> NEW
    NEW --> READY: "Owner + pre-grading submitted"
    READY --> IN_REVIEW: "Presenter assigned"
    IN_REVIEW --> DONE: "Review closed or archived"
    READY --> NEW: "Upstream clears owner (auto-fallback)"
    IN_REVIEW --> NEW: "Prerequisites cleared (forces re-prep)"
```

*Figure 1: Derived state machine transitions and automatic fallback paths computed purely from objective facts.*

:::card-grid{cols=2}
::card{tag="DESIGN 01" title="Illegal States Are Unrepresentable" tone="emerald"}
Every combination of facts converges deterministically to one valid phase, eliminating split-brain drift by construction.

::card{tag="DESIGN 02" title="Actions Imply Confirmation" tone="signal"}
Instead of syncing an extra `ownerConfirmed` boolean, confirmation derives directly from a non-empty owner-submitted `preGrading` assessment.

::card{tag="DESIGN 03" title="Strict Refinement With Auto-Fallback" tone="amber"}
`IN_REVIEW` strictly refines `READY`. If upstream sync clears owner or grading, a leftover `presenter` automatically drops back to `NEW`.

::card{tag="DESIGN 04" title="Decoupled Lifecycle vs Quality Scores" tone="neutral"}
Disputes and document quality scores compute independently. Closing a meeting advances to `DONE` so tighter future rubrics never reopen archived records.
:::

Because phases derive dynamically, the transition audit table becomes purely append-only: comparing derived status before and after each command appends immutable history without gating legality. Batch lifecycles (`COLLECTING → PREPARING → ORGANIZING → REVIEWING → DONE`) likewise drop sticky transitional enums like `RESCHEDULING`, modeling rescheduling directly as a command plus async side effect.

:::details{title="Inspect Pure Phase Derivation Function: resolvePhase (Java)" kind="code" open=false}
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
:::

---

## 4. Reliable Write Paths Without Multi-Document Transactions

### 4.1 Sorted Locks, Three-Step Write Order, and Four Outbox Safeguards

Every mutation enters through `AggregateUnitOfWork.execute`. Without heavy multi-document transactions, strict write ordering deliberately trades rare idempotent duplicates for zero lost domain events:

:::steps{variant="process"}
::step{title="Sorted Distributed Locks" badge="Deadlock-Free" tone="neutral"}
Sort all aggregate lock keys lexicographically before acquiring locks (30s TTL with 10s watchdog renewal) to eliminate cross-aggregate deadlocks.

::step{title="Strict Three-Step Write Order" badge="Events -> Aggregate -> Outbox" tone="signal"}
Persist immutable domain events first, updated aggregate second, and outbox tasks third. Crashing after events yields at worst an idempotent duplicate dispatch rather than permanently lost events.

::step{title="Snapshot-Diff Event Generation" badge="Causal Chain" tone="neutral"}
Compute domain events automatically from pre-mutation and post-mutation snapshot diffs carrying monotonic sequence numbers and a shared `causationId`.

::step{title="Out-of-Lock First Dispatch" badge="Short Lock Hold" tone="emerald"}
Release the lock before attempting initial async execution so slow networks never stall writers. Failed first attempts recover cleanly via scheduled backoff retries.
:::

Every external write (creating chats, booking meetings, generating docs, posting cards, running LLM checks) enters the outbox as a typed `SideEffectTask` guarded by four layers:

:::tabs
::tab{label="Dual Dedup Gates"}
Storage enforces both a sparse unique `idempotency_key` (preventing duplicate meetings per batch window) and a partial unique `reservation_key` allowing at most one active in-flight task per target.

::tab{label="CAS Lease Fencing"}
Claiming stamps worker ID and a 10-minute lease. Completion writes must match `status = RUNNING`, worker ID, and exact lease timestamp, blocking stale workers waking from long GC pauses.

::tab{label="Serial Buckets & Staggered Timeout"}
Pending tasks partition by `(aggregateType, aggregateId)` and run serially inside each bucket (preserving create-chat-before-invite order), while a semaphore caps cross-bucket API QPS. Batch wait caps at **8 minutes**, strictly below the **10-minute** lease so finishing handlers are never reclaimed prematurely.

::tab{label="Fill-If-Empty & Single-Shot Clients"}
Completion hooks write back external IDs only into empty fields to block late overwrites. Human contention (`SESSION_BUSY`) gets a 2-hour wall-clock retry window without spending real failure retries. HTTP clients execute once with zero inline retries and require explicit write acknowledgments.
:::

### 4.2 Two Hardening Fixes From Real Worker Hangs

:::columns{cols=2 ratio="50/50"}
::col
:::callout{type="incident" title="Isolated 8s Hard DNS Timeout (TimeoutDns)"}
Under container network jitter, blocking `InetAddress.getAllByName` ignores HTTP call timeouts and thread interruption because no socket exists yet, freezing whole worker pools. Wrapping egress DNS on a bounded elastic pool with an 8-second hard cutoff and 4 in-flight lookups per hostname isolates stalled domains.
:::

::col
:::callout{type="warning" title="Counterintuitive Budgets: Wider Timeouts Amplify Blast Radius"}
Scheduled jobs run under a single-flight budget guard dumping full thread stacks on timeout (never trust `Future.isDone()` after `cancel()`, as it flips true immediately while blocked threads linger). Raising an outbox retry budget from 15 to 45 minutes once multiplied a cluster stall during downstream degradation. Budgets must wrap real runtime tightly.
:::
:::

---

## 5. Deterministic Agent Tooling and Dual-Track Evaluation

LLMs appear in two bounded places (the chat assistant and offline document evaluation) under one rule: **models comprehend and propose, while deterministic code validates, authorizes, and commits.**

![Figure 2: Deterministic Agent Tool Boundaries, Five-Layer Defense, and Dual-Track Evaluation](/images/diagrams/state-machine-tool-defense.en.svg)

*Figure 2: Deterministic agent tool boundary covering non-forgeable identity, 3D dynamic RBAC, Readable views, and dual-track predicate evaluation.*

### 5.1 Non-Forgeable Identity, 3D Dynamic RBAC, and Readable Views

Reactive streaming runtimes hop threads constantly, causing `ThreadLocal` caller state to drop or bleed across users. Tools are forbidden from reading thread locals. An outer execution policy injects gateway-verified metadata explicitly into an immutable `ToolContext`, resolved into a non-forgeable `CallerIdentity`.

Operations converge onto a unified `{ op, args }` interface with lazy skill docs and argument normalization, backed by five layers of defense:

:::layers{direction="down" scale="Five-Layer Defense: Advisory -> Authoritative"}
::layer{level="L1" title="Prompt & Lazy Skill Guidance" tone="neutral"}
Provides operational context and intent guidance without acting as a security boundary.

::layer{level="L2" title="Strict JSON Schema Validation" tone="neutral"}
Rejects malformed payloads and invalid enums at the protocol boundary.

::layer{level="L3" title="Argument Normalization & Reference Checks" tone="amber"}
Handles camelCase-to-snake_case mapping, singular/plural alignment, and scalar coercion.

::layer{level="L4" title="Domain State Invariants" tone="signal"}
Validates operation legality against the live derived `FlowStatus`.

::layer{level="L5" title="3D Dynamic RBAC Matrix f(role, op, status)" tone="emerald" highlight=true}
Denies unregistered operations by default and enforces role-plus-phase rules with rate limits.
:::

| Permission Tier | Agent Verdict | Behavioral Contract |
| --- | --- | --- |
| `READ` | :badge[ALLOW]{tone="emerald"} | Returns self-explaining **Readable views** stating query scope, separating draft/active/archived records, and listing legal next actions beside the data |
| `CONTEXT_FREE` | :badge[ALLOW]{tone="emerald"} | Side-effect-free lookups and pure calculations |
| `WRITE` | :badge[GATED]{tone="amber"} | Requires matching caller role and live `FlowStatus` predicate |
| `SYSTEM_ONLY` | :badge[DENY]{tone="rose"} | System-level lifecycle progression closed completely to agents |

:::details{title="Inspect 3D Dynamic Authorization Logic (TypeScript)" kind="code" open=false}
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
:::

### 5.2 Dual-Track LLM Predicates With Deterministic Code Closure

Asking an LLM to assign a 0–100 score and judge pass/fail in one prompt creates score drift and entangles quality grading with compliance gates. Offline document evaluation isolates four deterministic layers:

:::card-grid{cols=2}
::card{tag="TRACK SPLIT" title="Separate Pass Track and Score Track" tone="signal"}
Track one judges minimum pass predicates and locks the verdict without seeing the stricter 100-point rubric. Passing the bar with a modest score is an explicit, valid outcome.

::card{tag="CODE CLOSURE" title="Models Judge Predicates, Code Computes Closure" tone="emerald"}
Models answer over thirty bounded semantic predicates with quotes. Pure domain code computes implication closure (higher facts satisfy implied lower facts), pass verdicts, and weighted totals.

::card{tag="GUARDRAIL" title="Stub Short-Circuit & Injection Guard" tone="amber"}
A deterministic detector short-circuits blank templates without calling an LLM and marks missing sections unsatisfied. Prompts declare document text untrusted data that cannot alter rules.

::card{tag="HOT RELOAD" title="Composite Input Fingerprint Cache" tone="neutral"}
A SHA-256 fingerprint covers document text, caller metadata, active config-center prompts, and model settings (excluding keys). Unchanged fingerprints reuse cache while rubric hot reloads trigger targeted re-runs.
:::

:::quote{label="Engineering Conclusion" cite="State-Machine Agent Harness"}
Once an agent service runs across days, coordinates multiple actors, and triggers irreversible writes, its backbone has to be a distributed state-machine service first. Locking boundaries into architecture tests, derived phases, write ordering, outbox leases, and dynamic permissions lets models stay useful without widening the blast radius of mistakes.
:::
