---
slug: durable-agentic-runtime
title: Designing a Dynamic-Workflow Durable Runtime
subtitle: Handling mid-flight edits, selective re-runs, human gates, and external drift in multi-day delivery tasks
summary: A causal derivation of a dynamic-workflow durable runtime for multi-day delivery: moving from document CAS contention to single-writer command queues, borrowing half of a level-triggered controller, propagating mid-flight edits cleanly, fixing semantic fingerprints, and moving conversation logs into the task domain.
date: 2026-12-22
category: systems
tags: [Durable Runtime, Dynamic Workflow, Command Queue, Replay]
readingTime: 13 min
featured: true
externalLinks:
  - "Published Essay: Overnight Task Harness in Practice | https://mp.weixin.qq.com/s/GsVimos8OtvgzbIdm4ppow"
  - "Published Essay: Elastic Compute Scheduling Agent | https://mp.weixin.qq.com/s/BeN6Oql2l9CWH57R5fsSFQ"
---

:::fact-strip
- Single-Writer Queue | Serializes concurrent mutations as immutable `Command` entries
- Half-Level Controller | Compares engine target vs last self-sent command, never fighting operators
- Semantic Projection | Hashes 4 explicit decision fields, excluding 30s polling telemetry
- Stateful Replay | Keeps real storage serialization, swapping only external fakes and virtual clock
:::

![Figure 1: Dynamic Workflow Durable Runtime Architecture Overview](/images/diagrams/durable-runtime-overview.en.svg)

*Figure 1: Dynamic Workflow Durable Runtime overview covering the command queue, atomic copy-on-write evaluation, half-level nodes, and stateful replay.*

## 1. Starting Point: Why Both Static Pipelines and Pure Agent Loops Break

A core backend release often spans fifteen hours: afternoon builds, working chats, shared cluster reservations, staged canary rollouts, overnight soak windows, morning promotion, and resource release. Chaining twenty steps in a line is simple. The real difficulty is that the outside world continuously interrupts the plan mid-flight.

:::card-grid{cols=3}
::card{tag="INPUT 01" title="External Platform Drift" tone="neutral"}
A build fails, a rollout trips a risk check, or an on-call engineer bypasses the orchestrator and manually clicks Pause on the release console.

::card{tag="INPUT 02" title="Mid-Flight Human Changes" tone="signal"}
An owner marks a risk alert as a false positive, delays promotion by an hour, swaps in a fixed commit mid-release, or skips an occupied canary cluster.

::card{tag="INPUT 03" title="Timers and Process Restarts" tone="amber"}
Soak windows open and unhandled failures escalate after 30 seconds, while runtime processes restart on deployments without dropping tasks or double-firing writes.
:::

Two familiar architectures hit a wall immediately under these conditions:

:::compare{verdict="Production delivery needs a dynamic-workflow durable runtime that survives restarts, absorbs safe mid-flight edits, and keeps LLMs off the write path."}
::left{title="Static CI/CD Pipelines" badge="Frozen at Launch" tone="rose"}
- Topology and parameters lock at launch, forcing full reruns or manual console cleanup on surprises
- Cannot natively edit a commit mid-flight and selectively rerun only affected downstream steps
- Lacks first-class impact previews and semantic approval gates

::right{title="Pure Conversational Agent Loops" badge="No Hard Invariants" tone="amber"}
- Prompts carry operational knowledge well, but cannot guarantee hard safety boundaries across long sessions
- Lacks atomic transactions, strict RBAC, and idempotent side-effect semantics
- Long-context attention decay turns direct write tools into production hazards
:::

:::callout{type="incident" title="Prototype Incident: Attention Decay Skipped Canary Gates"}
An early prototype loaded roughly 200,000 characters of runbooks into a long-context agent with direct write tools to release APIs. During a live drill, long-context attention decay caused the model to omit a canary percentage parameter and push straight to 100% traffic. The boundary became explicit: **models read facts, diagnose anomalies, and draft proposals, while strongly typed runtime code owns every production write.**
:::

---

## 2. Concurrency: From CAS Contention Rejecting Humans to a Single-Writer Queue

Every durable runtime starts with one concurrency question: **background probes, timers, callbacks, and humans all try to update the same task at once. Who goes first?**

:::compare{verdict="Splitting documents into per-step versioned rows does not fix the root cause: human approvals check and mutate multiple coupled steps over several seconds, still losing races to frequent background writes."}
::left{title="Queue-Free Document CAS (K8s Controller Style)" badge="High Contention" tone="rose"}
- Tasks live as versioned documents updated via read, compute, and CAS replace
- Retries are cheap for background loops, but human approvals take seconds to recompute impact
- Under multi-service parallel rollouts, background probes bump versions every few seconds and invalidate human clicks

::right{title="Single-Writer Command Queue (Temporal / Zeebe Style)" badge="Recommended" tone="emerald"}
- Human clicks, platform callbacks, and timers append as immutable `Command` entries per task
- One logical engine processes commands sequentially in milliseconds of pure memory computation
- Slow I/O runs outside on async workers, so human confirmations never fight version numbers
:::

:::callout{type="incident" title="Live Contention: 7 of 9 Human Approvals Rejected in 30 Minutes"}
Under the earlier document-CAS design, a rollout deploying a dozen services simultaneously wrote progress back every few seconds. When an engineer clicked confirm on chat cards, 7 out of 9 confirmations failed across three retries because background probes bumped the version during the few seconds of server-side impact calculation.
:::

### 2.1 Pure `handle(current, cmd)` and Compound Action Atomicity

The core engine transition is a pure function with zero database or network I/O. Earlier, splitting "swap artifact and reopen build" into two sequential commands caused command one to mutate state and invalidate command two, leaving the card showing "partially executed." The redesigned handler enforces one invariant: **a compound command commits completely or does not happen at all.**

:::steps{variant="process"}
::step{title="Clone an In-Memory Draft" badge="Isolated" tone="neutral"}
Never mutate persisted state in place. Apply every candidate change to `structuredClone(current)`.

::step{title="Validate and Apply All Actions" badge="All-or-Nothing" tone="signal"}
Verify permissions and preconditions for every action sequentially. Any single failure discards the entire draft.

::step{title="Deterministic Graph Settle" badge="Zero I/O" tone="neutral"}
Advance all ready DAG steps and register external operations as pending jobs without touching the network.

::step{title="Evaluate Policy and Notice Hooks" badge="State-Aligned" tone="neutral"}
Compute escalation timers, card updates, and guard hooks against the new snapshot in the same pass.

::step{title="Emit Structured Diff" badge="Atomic Commit" tone="emerald"}
Produce state updates, append-only events, created or voided jobs, and the caller reply in one payload.
:::

:::details{title="Inspect Core Implementation: handle(current, cmd) and Write Path Comparison" kind="code" open=false}
:::code-group
```ts title="Core Pure Function: handle(current, cmd)"
export function handle(current: TaskState, cmd: Command): HandleOutcome {
  const draft = structuredClone(current)

  for (const action of cmd.actions) {
    const check = validate(draft, action, cmd.issuer)
    if (!check.passed) {
      return HandleOutcome.rejected(check.reason)
    }
    applyAction(draft, action)
  }

  settle(draft)
  evaluateHooks(current, draft)
  return HandleOutcome.fromDiff(current, draft)
}
```

```ts title="Anti-Pattern: Whole-Document CAS Race"
const doc = await db.findOne(taskId)
const next = recompute(doc, userAction) // Multi-second calc while probes bump version
await db.replaceOne({ _id: taskId, version: doc.version }, next) // Frequent conflict rejection
```
:::
:::

### 2.2 Multi-Instance Exclusivity and Single-Write Atomicity Without Multi-Document Transactions

Command outcomes span state, events, and jobs across three collections. Two standard mechanisms achieve atomicity without multi-document transactions:

:::columns{cols=2 ratio="50/50"}
::col{title="Monotonic Fencing Leases"}
Each task tracks `{ taskId, holder, term, until }` using database clock time to avoid host skew. Every state write checks both `term == heldTerm` and `version == expectedVersion`, blocking stale writes from an instance waking after a long GC pause.

::col{title="Embedded State Outbox"}
State updates, events, jobs, and command replies commit together into an `outbox` field inside the state document in one atomic write. A forwarder copies items idempotently into target collections and clears the batch. Crash recovery drains pending `outbox` entries first.
:::

Command consumption avoids monotonic sequence cursors because concurrent writers can commit lower-numbered commands slightly late. Each command tracks its own processed flag, while the state snapshot records recently applied command IDs to prevent replay duplicates.

---

## 3. Inside Each Node: Deliberately Borrowing Half of a Level-Triggered Controller

Command queues resolve internal contention, but external platforms are never hermetically sealed. On-call engineers routinely pause or adjust rollouts directly on underlying consoles. Imperative step scripts that remember "line 3 finished, run line 4" desynchronize immediately.

Each node is therefore a pure, level-triggered function `decide(input) -> decision`. On every wakeup, it recomputes from scratch and declares the **full set of jobs** it currently wants active. The engine diffs that set against the previous set, creating new jobs and voiding unsent removed ones so nodes carry zero bookkeeping logic.

:::compare{verdict="In production delivery, fighting an on-call engineer for control is far more dangerous than drifting temporarily from declarative intent."}
::left{title="Full Kubernetes Controller" badge="Forces Reality Back" tone="rose"}
- Compares desired spec directly against live external platform state
- When an on-call engineer pauses a rollout manually, the next reconciliation tick immediately hits resume
- Fits replica-count control, but endangers human-supervised releases

::right{title="Half-Level Delivery Node" badge="Deliberately Restrained" tone="emerald"}
- Recomputes from scratch on every wakeup, but compares only engine `target` against the node's own last command
- Unchanged target emits zero new commands and reports external manual pauses faithfully
- Emits a new control command only when the engine's own target transitions (such as resuming from pause)
:::

:::details{title="Inspect Node Command Decision Logic (Java)" kind="code" open=false}
```java
String want;
if (in.target() == Target.PAUSE) {
    want = (last == null) ? null : "pause";
} else if (last == null) {
    want = "start";
} else if (last.is("pause")) {
    want = "resume";
} else {
    want = last.name();
}

if (want != null && (last == null || !last.is(want))) {
    if (last != null && last.inFlight()) {
        return running().jobs(watch(orderId)); // Wait for in-flight call first
    }
    if (last != null && last.isUnknown()) {
        return waiting(ask("earlier-call", last)).jobs(watch(orderId)); // Escalate to human
    }
    return running().jobs(watch(orderId), call(want, orderId));
}
if (in.target() == Target.RUN && observed.isPaused()) {
    return running().progress(waitingFor("platform-paused")).jobs(watch(orderId));
}
```
:::

:::card-grid{cols=2}
::card{tag="INVARIANT 01" title="Target Is Persistent State" tone="neutral"}
Human pauses and automated incident-watch pauses stack as separate records. Keeping `target` as state guarantees pending pauses never drop even if a step has not started or a call is in flight.

::card{tag="INVARIANT 02" title="Strict Serial Writes per Resource" tone="amber"}
If "start rollout" is still on the wire when a pause arrives, the node waits for the response before sending "pause" so opposite commands never arrive out of order.

::card{tag="INVARIANT 03" title="STOP Is a Multi-Step Lifecycle" tone="signal"}
Sending a cancel request does not mean stopped. Nodes remain in `stopping` until the external platform confirms termination, blocking new attempts and cleanup until `stopped`.

::card{tag="INVARIANT 04" title="Creators Own Resource Teardown" tone="emerald"}
A shared external order belongs to the step that created it. Stopping a downstream rollout step never cancels a shared deployment order created upstream.
:::

---

## 4. How "Dynamic" Works Without Losing Control

### 4.1 Clean Boundaries: Nodes, Workflows, Tasks, and Composite Nodes

One test separates all three concepts: **if a completely different business domain reuses it, does its definition need to change?**

:::card-grid{cols=3}
::card{tag="NODE" title="Nodes and Composite Nodes" tone="emerald"}
Platform code encapsulating deterministic capability with zero domain policy. Multi-step capabilities such as "undo release" or "reserve cluster with auto-restore" become Composite Nodes that expand into independently retryable sub-steps with local `finally` cleanup while exposing uniform outputs.

::card{tag="WORKFLOW" title="Workflow Templates" tone="signal"}
Domain-specific files arranging nodes into rollout stages, checks, and approval gates. Workflows never nest other workflows and remain clean acyclic graphs.

::card{tag="TASK" title="Tasks and planVersion" tone="neutral"}
Launch compiles the workflow into a task-owned plan stamped with `planVersion`. Later template edits never affect running tasks. Mid-flight topology edits create `planVersion + 1`, while user values stay in mutable task state.
:::

:::callout{type="warning" title="Workflow-Level WHILE Loops Are Explicitly Banned"}
Dynamic workflow loops force every step identity across the entire runtime to carry an extra iteration dimension, complicating UI rendering, reopen propagation, job ownership, and audits. Sharded iteration stays encapsulated inside a single node so workflows remain clean DAGs.
:::

### 4.2 Data Dependencies, Skip Semantics, and First-Class Questions

Steps connect either by reading upstream outputs (data dependency) or by declaring `after` (ordering only), governed by one visibility rule: **a step publishes its result once upon success, and partial intermediate state is never readable downstream.**

Skipping an upstream step creates a dangerous ambiguity because a missing skipped output (`null`) looks identical to a legitimately optional field. In one production incident, skipping "wait for build" caused downstream steps to interpret `null` as "keep existing build" and silently redeploy the old version everywhere. Making the safe mode default fixes this at every read site:

:::tabs
::tab{label="Required Read: $build.artifact"}
Default behavior. If the upstream step was skipped and produced no output, the engine blocks the downstream step from starting and opens a **Question** asking a human to reopen upstream, skip this step as well, or cancel the task.

::tab{label="Optional Read: $hold?"}
Allowed only when the workflow author explicitly handles `null` as a valid branch (such as skipping an occupied canary cluster or reusing the latest fixture snapshot). Pre-publish validation lists every `?` read site for review.
:::

:::callout{type="thesis" title="Question Is a First-Class Domain Object"}
Step failures, risk checks, missing required inputs, and agent change proposals all map to one canonical `Question` record specifying the reason, valid options, and eligible responders. Chat cards, the web UI, and agent tools read the same record, closing and updating every attached button atomically once answered anywhere.
:::

### 4.3 Mid-Flight Edits and Selective Re-Runs: Incremental Build Semantics

When an operator swaps a commit or reopens an earlier step mid-flight, manual downstream selection misses steps inevitably, while eagerly reopening everything downstream kills healthy rollouts or triggers premature runs. The runtime adopts Bazel-style incremental propagation with two delivery-specific guardrails:

:::stepper{title="Mid-Flight Reopen Walkthrough: Provisional Blocking and Selective Propagation"}
::frame{label="1. Reopen Upstream" state="Build: REOPEN[signal] | Verify: PROVISIONAL[amber] | ReleaseCluster: BLOCKED[rose]"}
An operator reopens an upstream step or edits a business value. The engine starts a new upstream attempt and marks downstream steps that read it as **provisional**. Downstream does not restart yet, but cleanup ordered after it is blocked so stale verification passes cannot prematurely release the reserved cluster.

::frame{label="2. Compare reads" state="Build: DONE(v2.4)[emerald] | reads Diff: CHANGED[signal] | Verify: RERUN[signal]"}
Every step records the exact `reads` (including external object IDs) it consumed at start time. When upstream emits a new result, unchanged values stop propagation immediately while changed values trigger automatic re-runs. Pure `after` edges, manual skips, and `@Live` control parameters (such as delayed soak times) never trigger spurious reopens.

::frame{label="3. Attempt Ownership" state="Verify: PASS[emerald] | LateJob(attempt=1): ARCHIVED[neutral] | ReleaseCluster: READY[emerald]"}
Once affected downstream steps pass, cleanup unblocks. Late external callbacks from superseded attempts carry `owner = (taskId, stepId, attempt)` and are archived quietly without waking the active attempt.
:::

### 4.4 Preview Dry-Runs and Semantic Confirmation Fingerprints

High-impact mutations dry-run through the exact same `handle(current, cmd)` function on an in-memory copy to render an impact preview. Before committing, the engine recomputes and verifies a **semantic confirmation fingerprint** shaped by four real production incidents:

:::steps{variant="timeline"}
::step{title="Pitfall 1: Whole-Object Hash" badge="30s Drift" tone="rose"}
Hashing the full target step failed because background polling updated `lastCheckedAt` every 30 seconds, invalidating skip cards four times in a row.

::step{title="Pitfall 2: Full Field-Diff Hash" badge="Cancel Loop" tone="rose"}
Task cancellation cleared polling timestamps, triggering endless "stale preview" loops that kept emitting identical cards.

::step{title="Pitfall 3: Card Prose Hash" badge="Typo Breakage" tone="amber"}
Hashing rendered card text meant fixing a single wording typo invalidated every pending approval card across active tasks.

::step{title="Final Design: Explicit Semantic Projection + Active Invalidation" badge="Stable" tone="emerald"}
Hash only 4 structured decision fields and recompute open proposals in milliseconds after each state change, replacing invalidated card buttons proactively.
:::

:::checklist{title="Semantic Confirmation Fingerprint Boundary"}
- [pass] Action kinds, target step IDs, and exact `attempt` numbers | Confirms the target round has not moved
- [pass] Key business values and platform resource IDs to be stopped | Canonicalizes unordered sets before hashing
- [fail] Polling timestamps, heartbeats, and progress percentages | Excludes 30-second self-drifting telemetry
- [fail] Tentative downstream impact lists and rendered card prose | Informational preview only, never a commit gate
:::

---

## 5. External Jobs, Task-Domain Conversation Logs, and Stateful Replay

### 5.1 Pre-Send Queue Check and Fail-Safe Unknown-State Parsing

To close the two-process race where a worker claims a "resume" job at the exact millisecond a human pauses the task, every platform-mutating job (`changesPlatform = true`) appends a lightweight pre-send validation command to the task queue before calling the external API. Read-only watches skip this check.

```mermaid
flowchart LR
    W["Worker claims write job"] --> Q["Enqueue check: still valid?"]
    Q -->|"Pause came first"| V["Drop without calling API"]
    Q -->|"Send came first"| C["Mark in-flight and call API"]
    C --> R{"Parse platform response"}
    R -->|"Verified status"| OK["Enqueue confirmed result"]
    R -->|"Timeout / unknown word"| U["Collapse to UNKNOWN and poll or ask"]
```

*Figure 2: Pre-send queue serialization and fail-safe unknown-state parsing.*

Rather than pretending cheap cross-platform `exactly-once` exists, workers pass idempotency keys where supported or check before writing otherwise. All external status parsing follows **fail-safe discipline**: branch only on status strings verified against platform code or live payloads, collapsing any unrecognized value or timeout into an explicit `UNKNOWN` state that keeps polling or opens a human Question.

### 5.2 Moving Conversation History Into the Task Domain

Routing user chat, automated failure analysis, and scheduled announcements through one framework-managed rolling session created constant contention: diagnostics interrupted user questions, user chatter pushed diagnostics into retry queues until tasks were already cancelled, and splitting sessions broke visibility between scheduled announcements and user confirmations.

:::compare{verdict="Framework sessions coupled chat history with single-threaded execution. Separating Record from Run removes the contention without losing shared visibility."}
::left{title="Framework Rolling Session" badge="Coupled Lock" tone="rose"}
- Chat transcript and concurrency lock live inside one session object
- Background diagnostics and human queries collide with busy retries
- Splitting into separate sessions breaks shared context

::right{title="Task-Domain Record + Independent Runs" badge="Concurrent & Shared" tone="emerald"}
- Own database stores an append-only public conversation record per task/chat
- User queries, diagnostics, and triggers run as isolated `Run` jobs concurrently
- Private tool payloads stay excluded from shared logs, and automated diagnostics omit proposal tools
:::

### 5.3 Full-Stack Stateful Replay and Cross-Version Compatibility

:::columns{cols=2 ratio="50/50"}
::col{title="Full-Stack Stateful Replay Harness"}
Keeps the real command queue, real storage serialization (pure in-memory mocks are banned after a serialization bug once turned a nested integer into a string and jammed a live release), real nodes, and real tool contracts. Only external platforms are swapped for **Stateful Fakes** with a **controllable virtual clock**, replaying multi-day incidents in minutes.

::col{title="Safe Overnight Code Upgrades"}
Task plans no longer embed frozen node output schemas because descriptors travel with live code. Pre-deploy checks validate every active task plan against new descriptors to ensure no consumed parameter or read field disappeared, backed by cross-version tests starting on the previous build and finishing on the new one.
:::

---

## 6. Three Deliberate Refusals

Overnight predictability depends as much on what the runtime explicitly refuses to build:

:::card-grid{cols=3}
::card{tag="REFUSAL 01" title="Never Fail a Task on One Step Error" tone="neutral"}
Terminal states are strictly :badge[Succeeded]{tone="emerald"}, :badge[Cancelled]{tone="amber"}, and :badge[Rolled Back]{tone="neutral"}. A failed step opens a Question and preserves full context.

::card{tag="REFUSAL 02" title="No Force-Run Bypassing Dependencies" tone="rose"}
Skipping prerequisite gates destroys DAG integrity and audit trails. Legitimate changes always flow through explicit previewed edits, skips, or plan revisions.

::card{tag="REFUSAL 03" title="No LLMs on the Production Write Path" tone="signal"}
Agents share the exact same facts and commands as engineers, proposing and diagnosing while deterministic code checks fingerprints and commits atomically.
:::

---

## Further Reading

- [Published Essay: Overnight Task Harness in Practice](https://mp.weixin.qq.com/s/GsVimos8OtvgzbIdm4ppow)
- [Published Essay: Elastic Compute Scheduling Agent](https://mp.weixin.qq.com/s/BeN6Oql2l9CWH57R5fsSFQ)
