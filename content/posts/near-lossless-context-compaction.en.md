---
slug: near-lossless-context-compaction
title: Near-Lossless Context Compaction for Long-Running Agents
subtitle: Designing around the YEF replacement invariant, deterministic bypass extractors, and lock-free CRDT joins
summary: Tail-first truncation silently drops early constraints, breaks tool-call pairs, and stalls turns. This design builds long-horizon compaction around the YEF single-boundary invariant, a 5-layer SPI split, deterministic fact extractors, and lock-free CRDT merges.
date: 2026-12-15
category: systems
tags: [Context Engineering, Compaction, CRDT, Runtime]
readingTime: 8 min
featured: true
---

:::fact-strip
- HC0–HC15 | 16 hard compaction constraints enforced as fail-fast assertions and tests
- 5 SPI Layers | Strict separation between invariant safety mechanisms and pluggable policies
- 70% / 85% | Async soft and sync hard watermarks keeping zero latency on the common path
- 0 Distributed Locks | Lock-free cross-instance convergence via append-only log and CRDT join
:::

## 1. Why Naive Tail-First Truncation Breaks in Long Sessions

When an agent chains dozens of tool calls and iterates across long debugging threads, context limits arrive fast. Most frameworks default to summing tokens backwards from the latest turn and dropping older turns off the front, causing three recurring production failures:

:::card-grid{cols=3}
::card{tag="FAILURE 01" title="Silent Constraint Amnesia" tone="rose"}
Early architectural decisions, negative rules, and ruled-out hypotheses vanish without warning, causing the model to repeat failed paths.

::card{tag="FAILURE 02" title="Broken Tool Pairs & API 400" tone="amber"}
Slicing directly between an `assistant(tool_use)` block and its matching `tool_result` violates provider schemas and aborts the turn mid-flight.

::card{tag="FAILURE 03" title="Missing 413 Net & Sync Stalls" tone="neutral"}
Oversized tool outputs trigger HTTP `413` loops with no deterministic fallback, or synchronous LLM summarization freezes user interaction for ten-plus seconds.
:::

The **Near-Lossless Context Compaction Engine** replaces ad-hoc truncation patches with executable invariants and a cleanly factored SPI pipeline.

---

## 2. Primary Invariant: The YEF Replacement Rule

The entire design anchors on one rule, **Hard Constraint 0 (HC0)**: given an original event sequence `A B C D E F`, once the older span `A B C D` compacts into summary `Y`, the assembled context delivered to the model **must equal `Y E F` exactly**.

![Figure 1: YEF Single-Boundary Compaction Invariant and Safe Pruning Bound](/images/diagrams/yef-compaction-invariant.en.svg)

*Figure 1: The YEF replacement invariant (HC0) driven by one monotonic boundary cursor and decoupled safe pruning.*

:::card-grid{cols=2}
::card{tag="PROPERTY 01" title="No Duplication" tone="emerald"}
Messages absorbed into summary `Y` never reappear verbatim inside the retained tail `E F`.

::card{tag="PROPERTY 02" title="No Gaps" tone="signal"}
The coverage end of `Y` meets the start of `E` directly at `compressedUntilPosition` with zero dropped events.

::card{tag="PROPERTY 03" title="Order Preservation" tone="neutral"}
Retained turns and summary slots strictly preserve original event order under concurrent compaction.

::card{tag="PROPERTY 04" title="Single-Boundary Atomic Visibility" tone="amber"}
Summary coverage, history filtering, and tail `cutoff` share one monotonic cursor. Unavailable summaries fall back to raw history rather than exposing torn mixed states.
:::

:::callout{type="thesis" title="Invariants Left in Comments Inevitably Rot"}
Around `HC0`, the engine formalizes **15 executable hard constraints (`HC1–HC15`)** covering tool-pair integrity, non-looping overflow fallback, immutable snapshot isolation, and physical pruning safety. Every constraint runs as a fail-fast runtime assertion backed by unit tests.
:::

---

## 3. Five-Layer Single-Responsibility SPI Pipeline

To serve chat assistants, multi-hour coding agents, and high-frequency monitors without core branching spaghetti, the engine separates fixed safety mechanisms from pluggable scheduling policies across five SPI layers:

:::layers{direction="down" scale="Data Flow: Policy Split -> Pure Sync Compact -> Async Orchestration -> Egress Guard"}
::layer{level="SPI 1" title="BoundaryStrategy (Cutoff Policy)" tone="neutral"}
Computes `cutoff` and `splitTurn` exclusively without touching summarization. Ships greedy tail-token retention and recent-turn-count retention.

::layer{level="SPI 2" title="Compactor.compact() (Pure Sync Pipeline)" tone="signal"}
Lock-free deterministic transformation: compute boundary, slice span, run incremental chunked summary, extract bypass facts, and emit `CompactionMeta`.

::layer{level="SPI 3" title="CompactionTrigger (Three-Tier Verdict)" tone="amber"}
Emits fixed :badge[NONE]{tone="neutral"}, :badge[ASYNC]{tone="amber"}, or :badge[SYNC]{tone="rose"} verdicts with pluggable `soft`/`hard` watermarks unifying `4+1` triggers (turn entry, post-tool injection, HTTP 413, `/compact`, and turn cap).

::layer{level="SPI 4" title="ContextEngine (Async Orchestration)" tone="neutral"}
Exclusively owns bounded thread pools, single-flight deduplication, and concurrent result arbitration, keeping `Compactor` pure and lock-free.

::layer{level="SPI 5" title="MessageSanitizer (Final Egress Guard)" tone="emerald" highlight=true}
Strips orphaned `tool_use` or `tool_result` blocks strictly on the outbound LLM view without mutating the write-side event log.
:::

This split simplifies testing: boundary math needs zero threads, async arbitration needs zero live models, and even a faulty custom policy cannot break provider API schemas past `MessageSanitizer`.

---

## 4. Deterministic Bypass Extractors: Hard Facts Outside the LLM

Pure LLM summarization naturally smooths over precision details across thirty turns, dropping **exact stack-trace lines, edited file paths, and explicit workspace rules**. Summary `Y` therefore pairs two complementary tracks:

:::compare{verdict="Incremental narrative summaries carry intent and conclusions while zero-LLM code extractors preserve exact operational facts."}
::left{title="Incremental Narrative Summary (LLM)" badge="Intent & Continuity" tone="signal"}
- Tracks both cross-turn conclusions (`CROSS_TURN`) and intra-turn tool progress (`IN_TURN`)
- Folds new spans incrementally onto prior summaries to resist multi-generation drift

::right{title="Deterministic Bypass Extractors (Code)" badge="Zero LLM Involvement" tone="emerald"}
- Pure code scans the compacted span and injects three verbatim factual blocks into the summary envelope
- Immune to attention decay or paraphrasing errors
:::

:::card-grid{cols=3}
::card{tag="BYPASS 01" title="Recent Tool Failure Stack" tone="rose"}
Preserves exit codes, failing commands, and core error frames so the agent never repeats dead-end calls.

::card{tag="BYPASS 02" title="Touched Files Manifest" tone="signal"}
Deduplicates paths and clearly separates read-only inspections from modified workspace files.

::card{tag="BYPASS 03" title="Workspace Rules" tone="emerald"}
Forwards active task constraints unaltered regardless of session length.
:::

:::callout{type="note" title="Omit on Empty"}
Every extractor obeys "Omit on Empty." When no failures or file edits occurred in the compacted span, zero empty headings or placeholder lines enter the context window.
:::

---

## 5. Lock-Free Async Concurrency and No-Loss Safety

To maintain **zero summarization latency on the common user path**, triggering splits into three watermarks with distinct failure semantics:

:::tabs
::tab{label="NONE (< 70%)"}
Under :badge[NONE]{tone="neutral"}, raw history assembles directly with zero extra turn latency.

::tab{label="ASYNC / soft (70%–85%)"}
Under :badge[ASYNC]{tone="amber"}, a bounded worker pool compacts an **immutable snapshot** in the background. Crucially, **`CallerRunsPolicy` is explicitly banned** so a full queue never degrades silently into main-thread blocking. Any failure on `soft` is a strict `noop`.

::tab{label="SYNC / hard (≥ 85% / 413)"}
Under :badge[SYNC]{tone="rose"}, a synchronous safety net reclaims space immediately. If the summary model times out or fails, blind retries are forbidden and the engine degrades to deterministic truncation repaired by `MessageSanitizer`.
:::

### Cross-Instance Lock-Free Arbitration and Safe Pruning

In horizontally scaled clusters, consecutive turns hit different nodes while async and sync compactions race. The engine **drops distributed locks completely**, appending compaction records to a shared log and converging lock-free via a CRDT monotonic join paired with a torn-read pruning bound:

:::stepper{title="Multi-Instance Compaction: CRDT Monotonic Join and Safe Pruning Walkthrough"}
::frame{label="1. Concurrent Writes" state="Node A (ASYNC): pos=40[amber] | Node B (SYNC): pos=55[signal] | Lock: NONE[emerald]"}
Node A's async compaction (covering up to 40) and Node B's sync compaction (covering up to 55) append out of order to the shared log with zero distributed locks or orphan-lock hazards.

::frame{label="2. CRDT Monotonic Join" state="merge(40, 55): pos=55[emerald] | Laws: Comm/Assoc/Idemp[signal] | Regression: IMPOSSIBLE[emerald]"}
Every read or replay path merges records by picking the highest valid `compressedUntilPosition`. Regardless of arrival order or clock skew, every node converges lock-free to `pos=55` without ever regressing.

::frame{label="3. Torn-Read Safe Pruning" state="pruningPos: 60[amber] | activeSummaryPos: 55[signal] | effectivePruning: min=55[emerald]"}
Before reclaiming raw history, storage enforces `min(pruningPosition, activeSummary.compressedUntilPosition)`, deleting only records strictly before `55`. Even under cross-shard torn reads, raw turns cannot disappear before their covering summary is visible.
:::

:::details{title="Inspect Lock-Free Arbitration and Pruning Bound (TypeScript)" kind="code" open=false}
:::code-group
```ts title="CRDT Monotonic Join"
export function mergeCompactionState(
  a: CompactionRecord | null,
  b: CompactionRecord | null
): CompactionRecord | null {
  if (!a) return b
  if (!b) return a
  // Strict single-boundary max: commutative, associative, and idempotent
  if (a.compressedUntilPosition !== b.compressedUntilPosition) {
    return a.compressedUntilPosition > b.compressedUntilPosition ? a : b
  }
  return a.createdAt >= b.createdAt ? a : b
}
```

```ts title="Torn-Read Safe Pruning Inequality"
// Reclaim raw history strictly before effectivePruningPosition only
const effectivePruningPosition = Math.min(
  pruningPosition,
  activeSummary.compressedUntilPosition
)
```
:::
:::
