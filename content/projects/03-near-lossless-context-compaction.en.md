---
slug: near-lossless-context-compaction
order: 3
title: Near-Lossless Context Compaction Engine for Agent Runtimes
tagline: Re-architecting long-horizon agent context governance around the YEF replacement invariant, deterministic bypass extractors, and lock-free CRDT joins
category: context
featured: true
highlightMetric: YEF Invariant · HC0–HC15
techStack: [Context Engineering, YEF Invariant, Async CRDT Join, SPI Architecture, Bypass Extractors]
repoUrl: ""
demoUrl: ""
coverImage: ""
previewType: compaction
status: Production Architecture
---

## 1. Why Naive Truncation Breaks Production Agents

When a production agent chains dozens of tool calls, inspects verbose logs, and iterates across multi-hour sessions, context limits arrive fast. Most frameworks default to **tail-first truncation**: sum tokens backwards from the latest message and drop everything older off the front.

Under real production workloads, naive truncation fails in three severe ways:

1. **Silent amnesia on early constraints**: architectural decisions, negative constraints, and already-ruled-out hypotheses vanish without warning, causing the model to repeat failed paths.
2. **Broken tool call pairs triggering API 400 errors**: slicing directly between an `assistant(tool_use)` block and its matching `tool_result` violates provider schemas and aborts the turn mid-flight.
3. **No 413 overflow safety net & synchronous stalls**: sudden oversized tool outputs trigger HTTP `413 Payload Too Large` loops with no deterministic fallback—or synchronous LLM summarization freezes user interaction for ten-plus seconds at every threshold.

We redesigned context management from first principles into a **Near-Lossless Context Compaction Engine**, governed by strict mathematical invariants and a clean SPI pipeline.

---

## 2. The Primary Invariant: YEF Replacement (HC0)

The entire engine revolves around a single foundational invariant—**Hard Constraint 0 (HC0), the YEF Replacement Invariant**:

Given an original message sequence `A B C D E F`, once the older span `A B C D` is compacted into summary `Y`, the assembled context delivered to the model **must equal `Y E F` exactly**.

```
Raw Event Log:    [Head Pinned]  A   B   C   D  │  E   F  [Current User]
                                   └─────┬─────┘  ▲
                                 Compacted to Y   └── compressedUntilPosition (Single Boundary)
                                         ▼
Assembled Window: [Head Pinned]  [Y: Summary + Bypass]  E   F  [Current User]
```

Behind that deceptively simple formula lie four non-negotiable guarantees:

1. **No Duplication**: nothing covered by `Y` ever reappears verbatim in `E F`.
2. **No Gaps**: the end of `Y` meets the start of `E` seamlessly with zero dropped events.
3. **Order Preservation**: retained turns and summary slots strictly honor original event order.
4. **Single Boundary & Atomic Visibility**: the coverage range of `Y`, the history filter boundary, and the tail `cutoff` are all driven by the exact same monotonic cursor `compressedUntilPosition`. Compaction becomes visible atomically—never exposing a torn state with half a summary and half raw history.

Around `HC0`, we formalized **15 executable hard constraints (`HC1–HC15`)** covering tool-pair integrity, deterministic overflow degradation, immutable snapshot isolation, and safe physical pruning bounds. Because **invariants written only in comments inevitably rot during refactors**, every constraint is enforced via fail-fast runtime assertions and unit tests.

---

## 3. Single-Responsibility SPI Pipeline: Mechanism vs. Policy

To support diverse agent profiles without branching spaghetti inside the core, the engine separates invariant safety mechanisms from pluggable scheduling policies across five single-responsibility SPI layers:

| SPI Layer | Responsibility | Built-In Mechanism / Pluggable Policy |
|---|---|---|
| **`BoundaryStrategy`** | Computes `cutoff` and `splitTurn` exclusively; never touches summarization | Ships two policies: greedy tail-token budget retention and recent-turn-count retention |
| **`Compactor.compact()`** | Pure synchronous, concurrency-free transformation | Deterministic pipeline: compute boundary → slice → incremental chunked summary → bypass extraction → emit `CompactionMeta` |
| **`CompactionTrigger`** | Fixed 3-tier verdict: `NONE / ASYNC / SYNC` | Pluggable `soft`/`hard` thresholds unifying `4+1` triggers (turn entry, post-tool injection, HTTP 413 fallback, built-in `/compact` tool, and turn-count cap) |
| **`ContextEngine`** | Exclusively owns async orchestration, bounded thread pool, single-flight deduplication, and result arbitration | Keeps underlying `Compactor` completely lock-free and pure |
| **`MessageSanitizer`** | Final egress guard before LLM API invocation | Strips orphaned `tool_use` or `tool_result` blocks strictly on the outbound view without mutating the write-side event log |

This separation makes verification surgical: boundary math tests need no threads, async arbitration tests need no live models, and even a faulty custom strategy cannot break API schema validity past `MessageSanitizer`.

---

## 4. Deterministic Bypass Extractors: Hard Facts Outside the LLM

A recurring weakness of pure LLM summarization is natural compression drift: ask a model to summarize thirty turns of debugging, and it smooths over **exact stack-trace lines, absolute paths of edited files, and explicit workspace rules**.

The engine therefore constructs `Y` through two complementary tracks:

- **Incremental Dual-Layer Narrative Summary**: maintains both cross-turn intent/conclusions (`CROSS_TURN`) and intra-turn intermediate tool progress (`IN_TURN`), folding new spans incrementally onto prior summaries to resist multi-generation drift.
- **Deterministic Bypass Extractors (zero LLM involvement)**: pure code scans the compacted span and injects three high-value factual blocks verbatim into the summary envelope:
  1. **Recent Tool Failure Stack**: preserves exit codes, failing commands, and core error frames so the agent does not repeat dead-end calls;
  2. **Touched Files Manifest**: automatically deduplicates and distinguishes read-only inspections from modified files;
  3. **Configurable Workspace Rules**: forwards active task invariants unaltered.

Every extractor obeys **"Omit on Empty"**: if no failures or edits occurred in the span, zero empty headings or boilerplate enter the context window.

---

## 5. Lock-Free Async Concurrency & No-Loss Proof

To keep **zero summarization latency on the common user path**, triggering splits into three tiers with differentiated failure semantics:

- **`NONE` (< 70%)**: assemble raw history directly.
- **`ASYNC / soft` (70% – 85%)**: executes compaction asynchronously against an **immutable snapshot** inside a bounded worker pool. Crucially, **`CallerRunsPolicy` is explicitly prohibited**—otherwise a saturated queue silently degrades async background work into synchronous main-thread blocking. Any failure on the `soft` tier is a strict `noop` that never disrupts the live turn.
- **`SYNC / hard` (≥ 85% or HTTP `413` overflow)**: acts as a synchronous safety net. If the summarization model itself times out or fails, the engine forbids blind retries (preventing infinite loops) and falls back immediately to deterministic truncation repaired by `MessageSanitizer`.

### Cross-Instance Lock-Free Arbitration: CRDT Monotonic Join

In horizontally scaled deployments, consecutive turns of one session can hit different nodes—an async compaction may finish right after another node raced ahead with a sync compaction, or a delayed async job may arrive late. Distributed locks add latency and orphan-lock failure modes.

Instead, we eliminated distributed locks completely. Compaction records append immutably to the shared session log, and every read/replay path arbitrates via a **CRDT monotonic join** that always selects the highest `compressedUntilPosition`:

```ts
export function mergeCompactionState(
  a: CompactionRecord | null,
  b: CompactionRecord | null
): CompactionRecord | null {
  if (!a) return b
  if (!b) return a
  // Monotonic single-boundary join: commutative, associative, and idempotent
  if (a.compressedUntilPosition !== b.compressedUntilPosition) {
    return a.compressedUntilPosition > b.compressedUntilPosition ? a : b
  }
  return a.createdAt >= b.createdAt ? a : b
}
```

Because the join is commutative, associative, and idempotent, all nodes converge lock-free to the broadest valid coverage under out-of-order delivery, clock skew, or sync races—and coverage boundaries can never regress.

### Decoupled Pruning & Torn-Read Proof

To bound storage growth without risking data loss, physical pruning of raw history is decoupled from async summarization and guarded by one invariant inequality:

```ts
const effectivePruningPosition = Math.min(pruningPosition, activeSummary.compressedUntilPosition)
```

Raw records strictly before `effectivePruningPosition` may be reclaimed. Even under cross-shard torn reads, it is mathematically impossible for raw history to disappear before its covering summary is durably visible—proving long-horizon compaction to be **lossless in coverage, duplicate-free, and monotonically non-regressing**.
