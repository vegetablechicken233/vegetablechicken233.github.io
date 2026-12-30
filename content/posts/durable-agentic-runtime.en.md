---
slug: durable-agentic-runtime
title: Designing a Dynamic-Workflow Durable Runtime
subtitle: Handling mid-flight edits, selective re-runs, human gates, and external drift in multi-day delivery tasks
summary: A step-by-step derivation of a dynamic-workflow durable runtime for multi-day delivery: moving from CAS contention to single-writer command queues, borrowing half of a level-triggered controller, propagating mid-flight value edits cleanly, fixing semantic fingerprints, and moving conversation logs into the task domain.
date: 2026-12-22
category: systems
tags: [Durable Runtime, Dynamic Workflow, Command Queue, Replay]
readingTime: 16 min
featured: true
externalLinks:
  - "Published Essay: Overnight Task Harness in Practice | https://mp.weixin.qq.com/s/GsVimos8OtvgzbIdm4ppow"
  - "Published Essay: Elastic Compute Scheduling Agent | https://mp.weixin.qq.com/s/BeN6Oql2l9CWH57R5fsSFQ"
---

## 1. Starting Point: Why Both Static Pipelines and Pure Agent Loops Break

Consider a typical multi-cluster production rollout for a core backend service. An engineer starts the release in the afternoon, lets canary stages bake overnight, and promotes to full traffic the next morning. The happy path touches twenty to thirty steps across multiple external platforms: waiting for builds and quality pipelines, spinning up a working chat, reserving shared deployment clusters, rolling out batches sequentially, verifying metrics and business impact, and releasing all clusters at the end.

Connecting twenty steps in a line is easy. What makes this hard is that **the outside world keeps changing during those fifteen hours, constantly interrupting the original plan**. Changes arrive from three independent sources:

1. **External platforms move**: a build fails, a rollout trips a risk check, or an on-call engineer bypasses the orchestrator and clicks "Pause" directly on the underlying release console.
2. **Humans change their minds mid-flight**: an owner marks a risk alert as a false positive, delays full rollout by an hour, swaps in a fixed commit hash mid-release, or skips a canary group currently occupied by another team's experiment.
3. **Time arrives**: a scheduled soak window opens, or a failed step goes unhandled for 30 seconds and needs escalation.

On top of that, the runtime processes themselves restart during every deployment and occasionally crash. Tasks must never vanish, and restarts must never fire duplicate external releases.

Two common approaches hit a wall quickly here:

- **Static pipelines cannot absorb mid-flight change**: Classic CI/CD pipelines freeze topology and parameters at launch. When something breaks halfway through, operators either rerun everything from scratch or leave the pipeline and clean up manually across consoles. Editing a single commit mid-flight and selectively rerunning only affected downstream steps is rarely a first-class operation.
- **Pure agent loops cannot hold production invariants**: An early prototype packed roughly 200,000 characters of runbooks into a long-context agent with direct write tools to release APIs. It worked in demos until a live drill exposed a serious failure: after long-context attention decay, the model omitted a canary percentage parameter and pushed straight to 100% traffic. That incident settled one rule: **prompts can carry knowledge, but they cannot enforce hard constraints.**

What production delivery actually requires is a **dynamic-workflow durable runtime**. Like a durable workflow engine, it survives crashes and multi-day waits. Unlike a static pipeline, it supports mid-flight value edits, selective re-runs, skips, pauses, rollbacks, and plan revisions safely. Models stay outside the production write path, reading authoritative state, diagnosing failures, and drafting change proposals for humans to approve.

---

## 2. Concurrency: From CAS Contention Rejecting Humans to a Single-Writer Command Queue

Every durable runtime faces one fundamental question first: **background probes, timers, platform callbacks, and humans all try to update the same task at the same time. Who goes first, and what happens to the writer that arrives second?**

Industry runtimes split into two proven patterns:

- **Serialized command queue**: Used by engines like Temporal and Zeebe. Every external signal, completed job, and timer appends to an ordered per-task log and is processed sequentially by one logical engine. Slow I/O runs outside on separate workers. A human click simply appends a command to the tail, so it never gets rejected just because background tasks are busy.
- **Queue-free optimistic reconciliation**: Used by Kubernetes controllers. Objects carry a version number. Any writer reads the current object, computes the next state, and writes back with compare-and-swap (CAS). On conflict, the writer retries. For a cheap background controller, retrying costs almost nothing.

The earlier design followed the second pattern. Each task lived as one versioned document. Background loops polled external platforms every few seconds and wrote updated snapshots back, bumping the version each time. Human confirmations used the same read-compute-CAS path.

Under multi-service parallel rollouts, this broke human workflows badly. When one task deployed a dozen services simultaneously, background probes updated progress every few seconds. When an engineer clicked "Confirm" on a card, the server needed several seconds in memory to recompute impact and validate preconditions. By the time it tried to commit, the document version had already moved. After three retries, the confirmation failed. In one real incident, an engineer clicked confirm 9 times in half an hour and had 7 clicks rejected by version conflicts.

Splitting the document into per-step versioned rows does not solve the root cause. A meaningful human confirmation inspects and updates multiple coupled steps together. As long as a multi-second human validation races against frequent background writes over version numbers, humans keep losing.

### 2.1 Single-Writer Command Queue and Atomic Copy-on-Write Execution

The redesigned runtime switches its outer backbone to the serialized queue model. Human clicks, platform job results, and expired timers all enter the task's queue as immutable **Commands** processed one at a time.

The core handler is a pure, in-memory function that performs zero database writes and zero network calls:

```ts
export function handle(current: TaskState, cmd: Command): HandleOutcome {
  // 1. Mutate an in-memory copy, never the original snapshot
  const draft = structuredClone(current)

  // 2. Validate and apply every action; reject the entire copy on any failure
  for (const action of cmd.actions) {
    const check = validate(draft, action, cmd.issuer)
    if (!check.passed) {
      return HandleOutcome.rejected(check.reason)
    }
    applyAction(draft, action)
  }

  // 3. Deterministically advance ready DAG steps; emit jobs instead of running I/O
  settle(draft)

  // 4. Evaluate notification and policy hooks against the new state
  evaluateHooks(current, draft)

  // 5. Return full structured diff: state update, events, jobs, and caller reply
  return HandleOutcome.fromDiff(current, draft)
}
```

One hard invariant came directly from a production incident: **a compound command with multiple actions either commits completely or does not happen at all.** Earlier, a card saying "swap artifact and reopen build step" ran as two separate commands. Command one mutated state, and command two immediately failed validation against the new state, leaving the card showing "partially executed." Bundling multiple actions into one atomic copy-on-write `handle()` call eliminates torn execution permanently.

In the concurrent rollout scenario, clicking "Confirm" now simply appends a command to the tail. Ahead of it sit a handful of platform updates taking a few milliseconds each in memory. When its turn arrives, it commits cleanly with zero version contention.

### 2.2 Multi-Instance Exclusivity and Single-Write Atomicity Without Multi-Document Transactions

Processing a command produces three outputs across three collections: state updates, append-only audit events, and external jobs. Without heavy multi-document database transactions, how can the engine prevent a crash from writing "step is running" while dropping the job that actually calls the external platform?

Two standard mechanisms close the gap cleanly:

1. **Lease ownership with a monotonic fencing token**: Each task has an ownership record `{ taskId, holder, term, until }`. Before claiming a task, an instance increments `term` and sets `until` using database clock time (avoiding host clock skew). Every state write verifies both `term == heldTerm` and `version == expectedVersion`. If instance A freezes during a long GC pause and instance B takes over as `term + 1`, instance A's stale write fails harmlessly and its in-memory result is discarded.
2. **Embedded outbox inside the state document**: The engine writes the new task state together with the batch of events, new jobs, cancelled jobs, and command replies into an `outbox` array inside the state document in a single atomic write. A forwarder copies each item idempotently (by event sequence number or unique job ID) into its target collection and clears the batch afterward. If a process dies mid-forward, the next owner drains the pending `outbox` before reading new commands.

Command consumption also avoids a naive monotonic cursor ("processed up to seq N"). Because multiple writers insert commands concurrently, a lower-numbered command can land in storage slightly later and get skipped forever by a cursor. Instead, each command carries its own processed flag, while the state document records recently applied command IDs so crash recovery never executes the same command twice.

---

## 3. Inside Each Node: Deliberately Borrowing Only Half of a Level-Triggered Controller

The command queue solves internal concurrency, but external platforms introduce a different failure mode. Underlying release consoles are never sealed off: on-call engineers routinely log in directly to click "Pause" or adjust rollout traffic by hand.

If a node runs like an imperative script ("line 1 create release, line 2 start rollout, line 3 wait"), any manual touch on the external console immediately breaks its assumptions. Each node is therefore a pure, **level-triggered** function `decide(input) -> decision`. Every time the engine wakes it, the node recomputes from scratch and returns the full set of jobs it currently wants active. The engine diffs that set against the previous set, creating new jobs, keeping running ones untouched, and voiding removed jobs that have not yet been sent. Nodes never maintain manual job bookkeeping.

**Crucially, however, the runtime borrows only half of the Kubernetes controller pattern.**

A full controller compares desired state against live external state and forces reality back whenever they diverge. That works for container replica counts, but it is dangerous in production rollouts. If an on-call engineer manually pauses a live rollout because metrics look wrong, a full controller sees "desired = running, actual = paused" and immediately hits resume, fighting the human operator.

Nodes therefore decide whether to issue a new external command by comparing only two things: **the target the engine currently sets (`RUN`, `PAUSE`, or `STOP`) and the last command the node itself sent**, never the platform's live state:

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
        return running().jobs(watch(orderId)); // Wait for the in-flight call first
    }
    if (last != null && last.isUnknown()) {
        return waiting(ask("earlier-call", last)).jobs(watch(orderId)); // Ask a human
    }
    return running().jobs(watch(orderId), call(want, orderId));
}
if (in.target() == Target.RUN && observed.isPaused()) {
    return running().progress(waitingFor("platform-paused")).jobs(watch(orderId));
}
```

This simple rule preserves four production invariants at once:

1. **Never fight an on-call engineer**: If the runtime's target stays `RUN` and someone manually pauses the platform rollout, the node sends no new command. It faithfully reports "paused externally on platform" and waits. A new command fires only when the engine's own target changes (for example, switching from paused back to running).
2. **Target is persistent state, not a one-shot event**: Multiple pause sources (a human pause plus an automated incident-watch hook) stack as separate records on the task. Only when all pause records clear does the target return to `RUN`. Even if a step has not started yet or an earlier call is still in flight, keeping `target` as state guarantees the pending pause is never dropped.
3. **One write command in flight per target at a time**: If "start" is still on the wire when a pause arrives, the node waits for the response before sending "pause," preventing opposite commands from arriving out of order.
4. **Stopping is a multi-step lifecycle, and whoever creates a resource owns stopping it**: When a step reopens or a task cancels, the old attempt receives `Target.STOP` and stays in `stopping` until the external platform confirms termination. Neither a new attempt nor cleanup steps may start until the old attempt reports `stopped`. Likewise, a rollout step stopping never cancels a shared deployment order created by an upstream creation step.

---

## 4. How "Dynamic" Works Without Losing Control

With the queue and node model grounded, the central question of a dynamic workflow comes into focus: **how does a pre-declared task graph accept mid-flight value edits, selective re-runs, skips, human decisions, and plan revisions without corrupting state?**

### 4.1 Clean Boundaries: Nodes, Workflows, Tasks, and Composite Nodes

Over time, workflow engines accumulate awkward "system workflows," such as "undo a release" or "reserve a cluster for an experiment and auto-restore at deadline." Because they span multiple waitable steps, early versions modeled them as workflow templates, triggering dozens of special cases: no team owned publishing them, search had to hide them, UIs marked them read-only, and they bound to no fixed service.

One clean test separates all three concepts: **if a completely different business domain reuses it, does its definition need to change?**

- **Node**: Platform code encapsulating deterministic capability with zero domain policy.
- **Workflow**: A business-specific file arranging nodes into rollout stages, checks, and gates.
- **Task**: One concrete execution instantiated from a workflow version or directly from a standalone node.

Multi-step capabilities carrying zero domain policy become **Composite Nodes**. At launch, a composite node expands inside the task's plan into its internal sub-steps (so individual sub-steps keep their own checkpoints and can retry independently) plus its own local `finally` cleanup, while exposing only uniform phases and declared outputs to the outside world.

At the same time, the workflow language **deliberately bans workflow-level `WHILE` loops**. Dynamic loops force every step identity across the entire system to carry an extra loop-iteration dimension, complicating UI rendering, reopen propagation, job ownership, and audit logs. Sharded iteration stays encapsulated inside a single node, keeping the workflow layer a clean DAG.

At launch, the engine compiles the workflow into a **task-owned plan** stamped with `planVersion`. Updating a workflow template later never affects running tasks. Editing a running task's topology creates a new plan version (`planVersion + 1`). User-supplied values stay in task state rather than hard-coded in the plan, making mid-flight value edits straightforward.

### 4.2 Data Dependencies, Skip Semantics, and First-Class Questions

Steps connect in two distinct ways: reading an upstream output (implicit data dependency) or declaring `after` without reading data (pure ordering). One visibility rule holds everywhere: **a step publishes its result once upon success, and half-finished intermediate state is never readable downstream.**

Mid-flight, humans often skip slow or blocked steps. That creates a dangerous ambiguity: a skipped upstream step yields no output (`null`), which looks identical to a workflow branch that legitimately needs no value (such as a config-only rollout with no new code commit). In one real incident, someone skipped "wait for build," downstream steps saw a `null` build ID, treated it as "keep existing build," and silently redeployed the old version across every cluster.

Blocking all downstream steps on any skip is not viable either. Skipping an occupied canary group or skipping a slow fixture generator to reuse the latest valid snapshot are both legitimate workflows.

The clean fix puts the choice at every read site while making the **safe mode the default**:

- **Required read**: Written as `$build.artifact`, this is the default. If the upstream step was skipped and produced no output, the engine blocks the downstream step from starting and opens a **Question** asking a human to reopen upstream, skip this step too, or cancel.
- **Explicit optional read**: Written as `$hold?`, this is allowed only when the workflow author intentionally handles `null` as a valid branch. Pre-publish validation lists every `?` read site for explicit review.

Here, **Question is a first-class domain object**. Whether a task pauses for a step failure, a risk check, a missing required input, or an agent's change proposal, the system creates one canonical `Question` record specifying why it stopped, what options exist, and who is authorized to answer. Chat cards, the web UI, and agent tools all read the same record. Answering it anywhere closes the question and updates all attached card buttons in the same atomic commit.

### 4.3 Mid-Flight Edits and Selective Re-Runs: Incremental Build Semantics

When an engineer swaps a commit hash or reopens an earlier step mid-flight, which completed downstream steps should re-run?

Two naive approaches failed in opposite directions:

- **Manual selection**: Asking humans to check every affected step in a complex DAG fails inevitably. Missing one intermediate branch step caused a rollout to display the new commit while deploying yesterday's build.
- **Eagerly reopening everything downstream**: Reopening "reserve deployment group" immediately killed a healthy in-flight rollout even when re-reservation returned the exact same group, and it started downstream steps prematurely before upstream had produced a new output.

The working solution borrows from incremental build tools like Bazel, plus two guardrails required by side-effecting delivery:

1. **Every step records `reads` at start time**: Each step stores the exact upstream outputs and condition inputs it consumed. When an upstream step finishes a new attempt, the engine compares the new output against each downstream step's recorded `reads`. If identical, propagation stops immediately. If different, the downstream step automatically re-runs. To prevent false equality on side effects, steps that create external objects must include the platform object ID (such as a release order ID) in their output.
2. **Downstream results become "provisional" while upstream is re-running**: Waiting solely for upstream completion leaves a hazardous window. Suppose a rollout step is re-running while two downstream verification steps still show `SUCCEEDED` from the previous round. A cleanup step ordered after those verifications sees two successes and immediately releases the cluster while the new rollout is still starting. A strict rule closes that window: **while any read upstream step is re-running without a new result, downstream steps hold their old results provisionally.** They do not restart yet, but nothing ordered after them may advance on their stale success.
3. **Separate data inputs from `@Live` control parameters**: Editing a build ID triggers selective re-runs. Editing a scheduled soak time marked `@Live` updates running steps in place without recording into `reads` and never drags already-completed steps backward. Pure `after` edges never trigger re-runs, and manually skipped steps never auto-revive when values change.

Finally, late-arriving external jobs from a superseded attempt cannot corrupt the new run because every job carries `owner = (taskId, stepId, attempt)`. Results whose `attempt` no longer matches are archived quietly without waking the step.

### 4.4 Preview, Semantic Confirmation Fingerprints, and Automatic Invalidation

High-impact mutations (reopen, skip, value edit, plan edit, cancel) first dry-run through the exact same `handle(current, cmd)` function on an in-memory copy to render an impact preview: steps that will re-run immediately, external platform objects that will stop, and downstream steps whose results will go provisional.

Between showing the preview and clicking confirm, seconds or minutes pass while the task keeps moving. Before committing, the engine recomputes the command against current state and compares a **semantic confirmation fingerprint**.

Four production incidents exposed how easily this fingerprint can go wrong before the projection rules converged:

- Hashing the entire target step object failed because background polling refreshed `lastCheckedAt` every 30 seconds, invalidating skip cards four times in a row.
- Hashing full before/after field diffs broke task cancellation because cancellation cleared polling timestamps, causing repeated "stale preview" loops that re-emitted identical cards.
- Hashing rendered prose lines on the card meant fixing a single wording typo invalidated every pending approval card across active tasks.

All four failures shared one root cause: **hashing more than what the human actually saw and cared about.** The final rule uses an **explicit field-by-field semantic projection** covering only four structured inputs: action kinds, target step IDs with exact `attempt` numbers, key business values shown on the card (commit, build ID, target ratio, timestamps), and external platform resource IDs that will be stopped. Unordered lists are canonicalized before hashing. Polling heartbeats, progress percentages, and tentative "may re-run later" lists stay excluded.

Because every open proposal is tracked as a `Question`, the engine re-evaluates the few open proposals in memory after each state-changing command (taking milliseconds). The moment a proposal's semantic fingerprint changes, the engine closes it and updates the chat card immediately to "State changed. This card is no longer valid." Any card still showing live buttons is guaranteed actionable.

---

## 5. External Jobs, Task-Domain Conversation Logs, and Stateful Replay

### 5.1 Pre-Send Queue Check and Fail-Safe Unknown-State Parsing

Because nodes never make network calls, an async worker claims and executes external jobs. That leaves one subtle race: a worker claims a "resume rollout" job at the exact millisecond a human pauses the task and the engine voids that job.

The fix brings the race back into the single-writer queue: **before sending any platform-mutating job (`changesPlatform = true`), the worker appends a lightweight "about to send, still valid?" command to the task queue.** Now "pause" and "about to send" have a strict total order. If pause came first, the engine tells the worker to drop it. If send came first, the engine marks the job in-flight so the node waits for its response before sending pause. Read-only watch jobs skip this round trip.

Across external platforms, the runtime never pretends cheap end-to-end `exactly-once` exists. Where platforms accept idempotency keys, workers pass the job identity; otherwise they check before writing. Above all, the execution layer enforces **fail-safe unknown-state parsing**: branching on external status strings is allowed only for values verified against platform documentation or live payloads. Any unrecognized status or timed-out write collapses to an explicit `UNKNOWN` state that keeps polling or opens a human question, never silently falling through to "succeeded."

### 5.2 Moving Conversation History Out of Framework Sessions Into the Task Domain

Early integrations routed user chat, automated failure diagnostics, and scheduled announcements through one framework-managed rolling session per chat. Contention broke immediately. Background analysis interrupted active user replies. User messages forced diagnostics into busy-retry queues until the task was already cancelled, dropping stale diagnostics into chat. Splitting them into separate sessions broke context so the chat session could not see a version summary posted by a scheduled trigger moments earlier.

The root flaw was coupling two orthogonal concerns inside one `Session` object: **the history of what was said in the chat** and **the concurrency unit that runs one turn at a time**.

The fix separates **Record** from **Run**:

- **Task-domain conversation record**: The runtime's own database stores an append-only ledger per chat/task capturing human messages, posted cards, public agent replies, and concise action summaries.
- **Independent bounded runs**: Every user query, failure analysis, and scheduled trigger executes as its own isolated job run. Follow-up messages from a human can interrupt their own in-flight reply while background diagnostics run concurrently without colliding. Every run reads the same shared conversation ledger alongside the exact same fine-grained task state view that humans see.

Permission boundaries stay clean too: raw outputs from private user-authenticated tool calls stay out of the shared public ledger so another user with lower privileges never inherits them. Automated failure diagnostics also omit proposal-creation tools by default, outputting text guidance only so they never post a duplicate card competing with the system's own failure card.

### 5.3 Full-Stack Stateful Replay and Cross-Version Compatibility

Overnight runtimes fear two regressions: breaking engine invariants in production, and deploying new code that breaks long-running tasks launched on yesterday's build.

For the first, the codebase runs a **full-stack replay harness** keeping the real command queue, real storage serialization, real node logic, and real tool interfaces. Pure in-memory mocks are banned after a serialization bug once turned a nested integer into a string and jammed a live rollout while unit tests stayed green. Only external platforms are swapped for **Stateful Fakes** driven by a **controllable virtual clock**, enabling engineers to fast-forward dozens of hours of real multi-day incidents in minutes before merge.

For the second, task plans no longer embed frozen copies of node output schemas because node descriptors travel with live code. Before deployment, an automated verifier checks every active task's plan against the new code's node descriptors to ensure no consumed parameter or read output field was removed or altered, paired with cross-version tests that launch tasks on the previous release and finish them on the new build.

---

## 6. Three Deliberate Refusals

What keeps an overnight runtime predictable is defined as much by what it explicitly refuses to build:

| Deliberate Refusal | Resulting Invariant |
| --- | --- |
| **Never fail a whole task on a single step error** | Terminal states are strictly `Succeeded`, `Cancelled`, and `Rolled Back`. A failed step opens a Question and preserves full context in place. |
| **No force-run bypassing DAG dependencies** | Skipping prerequisites breaks causal auditability. Every legitimate path change goes through an explicit, previewed edit, skip, or plan revision. |
| **Never place LLMs on the production write path** | Agents share the exact same facts and commands as engineers, proposing and diagnosing while deterministic code checks fingerprints and commits atomically. |

---

## Further Reading

For extended field notes on overnight task harnesses and elastic compute scheduling behind this architecture, see:

- [Published Essay: Overnight Task Harness in Practice](https://mp.weixin.qq.com/s/GsVimos8OtvgzbIdm4ppow)
- [Published Essay: Elastic Compute Scheduling Agent](https://mp.weixin.qq.com/s/BeN6Oql2l9CWH57R5fsSFQ)
