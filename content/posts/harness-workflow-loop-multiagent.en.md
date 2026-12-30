---
slug: harness-workflow-loop-multiagent
title: Harness, Workflow vs. Loop, and Multi-Agent Boundaries
subtitle: Why production reliability depends more on the deterministic shell around the model than on a smarter brain alone
summary: Practical boundaries for Agent = LLM + Harness: progressive knowledge disclosure on the input side, three output control principles, nesting Agent Loops inside Workflows, when to split into Multi-Agent, and why knowledge iteration requires evaluation gates and decay.
date: 2026-11-28
category: methodology
tags: [Agent Harness, Workflow, Agent Loop, Multi-Agent]
readingTime: 9 min
featured: false
---

:::quote{label="Core Premise" cite="Agent = LLM + Harness Engineering"}
An LLM is only a reasoning engine, never a complete production system. What turns probabilistic reasoning into a dependable operator is the outer deterministic shell: Harness Engineering.
:::

![Figure 1: Production Agent Engineering Landscape](/images/diagrams/production-agent-landscape.en.svg)

*Figure 1: Production agent landscape combining progressive input disclosure, a deterministic shell nesting bounded reasoning, and gated knowledge iteration.*

## 1. Six Deterministic Subsystems Around the Model

When a production agent misbehaves (misses state, calls the wrong API, or drifts across long chains), the knee-jerk reaction is waiting for a smarter base model or padding the system prompt. Reliable production operation comes from building six deterministic subsystems around the model first:

:::card-grid{cols=3}
::card{tag="01 CADENCE" title="Execution Cadence" tone="neutral"}
Explicit rules defining when the agent wakes up, waits on external events, and terminates a bounded turn.

::card{tag="02 STATE" title="Authoritative World View" tone="signal"}
Reloading ground truth from authoritative stores every turn instead of trusting stale chat transcripts.

::card{tag="03 ACTIONS" title="Domain-Level Actions" tone="emerald"}
Encapsulating raw mutations into intent-level primitives that enforce business invariants inside code.

::card{tag="04 TRUST" title="Input Trust Boundaries" tone="amber"}
Separating untrusted external payloads, read-only observations, and gateway-injected non-forgeable caller identities.

::card{tag="05 EFFECTS" title="Durable Side Effects" tone="signal"}
Backing every external write with idempotency keys, outbox registration, and recoverable async state transitions.

::card{tag="06 REPLAY" title="Observability & Replay" tone="neutral"}
Capturing exact turn inputs and decisions so every failure replays deterministically inside an offline harness.
:::

With these six pieces intact, mid-sized models reach high reliability. Without them, stronger frontier models simply widen the blast radius of uncontrolled side effects.

---

## 2. Input Side: Knowledge Carriers and Progressive Disclosure

Prompts, RAG, Memory, Skills, Knowledge Graphs, and Fine-Tuning are not rival paradigms. From first principles, they are **engineering carriers differing in storage medium, granularity, and injection timing**:

| Carrier | Typical Granularity | Injection Timing | Attention Guarantee | Core Trade-Off |
| --- | --- | --- | --- | --- |
| **Permanent Prompt / Root Rules** | Highest-priority invariants and boundaries | Loaded unconditionally every turn | :badge[ALWAYS]{tone="amber"} | Bloated rules dilute attention and require strict size caps |
| **Skills / On-Demand SOPs** | Task-specific workflows and heuristics | Loaded lazily when triggered | :badge[ON-DEMAND]{tone="neutral"} | Relies on trigger accuracy and shines in human-in-the-loop work |
| **RAG / Domain Knowledge Base** | Fine-grained docs and precedent cases | Retrieved and verified per query | :badge[RETRIEVED]{tone="neutral"} | Quality hinges on recall and noise filtering rather than dump size |
| **Authoritative State / Tool Outputs** | Live facts and dynamic rules for this moment | Enters focus immediately on call | :badge[GUARANTEED]{tone="emerald"} | Guaranteed to be seen when invoked, ideal for live guardrails |

:::callout{type="thesis" title="Context Is a Finite Attention Budget"}
The input-engineering challenge is never stuffing everything into a million-token window. It is using **progressive disclosure** to achieve complete knowledge coverage across the system while keeping every single turn razor-sharp.
:::

---

## 3. Output Side: Three Principles of Harness Control

Models excel at fuzzy synthesis, anomaly triage, and drafting proposals, yet struggle with zero-error execution of rigid rules. Output control distills into three principles:

:::card-grid{cols=3}
::card{tag="PRINCIPLE 01" title="Deterministic Division of Labor" tone="signal"}
Arithmetic, state-machine transitions, authorization, deduplication, timeouts, and literal quote verification belong strictly in deterministic code. Reserve LLMs for unstructured comprehension and proposals.

::card{tag="PRINCIPLE 02" title="Domain Intent Interpreters" tone="emerald"}
Never expose raw CRUD APIs while begging the model in prose to call them in order. Converge tools into cohesive domain actions owning normalization, preconditions, and RBAC.

::card{tag="PRINCIPLE 03" title="Reverse Guidance (Guardrails + Signposts)" tone="amber"}
Move operational rules from distant prompts onto live tool outputs: include query scope, draft vs archived labels, legal next actions, and exact fixes inside rejection errors.
:::

:::quote{label="Safety Invariant" cite="Output Boundary"}
Production safety is not praying the model avoids mistakes. It is architecting interfaces so the model lacks the capability to violate invariants.
:::

---

## 4. Nesting Workflow and Agent Loop

Claiming that mature coding agents and Skills make workflows obsolete mistakes interactive chat sessions for the whole of production engineering. Rather than competing, Workflow and Agent Loop form a nested architecture:

:::compare{verdict="Workflows own durability, topology, and hard constraints, while bounded Agent Loops handle reasoning, triage, and proposals inside strict gates."}
::left{title="Skills & Open-Ended Loops" badge="Human-in-the-Loop" tone="signal"}
- Excels at unfamiliar debugging, design exploration, and ad-hoc synthesis
- Humans steer every turn so flexibility outweighs strict upfront structure
- Fails quickly when left unsupervised over long-running irreversible writes

::right{title="Deterministic Workflow / Runtime" badge="Headless Backbone" tone="emerald"}
- Drives scheduled reconcilers, webhooks, overnight waits, and outbox retries
- Enforces DAG dependencies, approval gates, and deterministic rollbacks
- Carries the vast majority of real production progression when nobody is chatting
:::

:::layers{direction="down" scale="Nested Architecture: Deterministic Backbone Enclosing Bounded Reasoning"}
::layer{level="OUTER" title="Deterministic Workflow / Durable Runtime" tone="emerald" highlight=true}
Owns authoritative task state, DAG dependencies, RBAC approval gates, durable outbox delivery, and replayable audit logs.

::layer{level="INNER" title="Bounded Agent Loop" tone="signal"}
Reads authoritative state, investigates anomalies, and drafts structured change proposals inside narrow read-heavy boundaries.

::layer{level="GATE" title="LLM Proposes, Deterministic Code Disposes" tone="amber"}
Every proposal undergoes deterministic impact preview, semantic fingerprinting, permission checks, and single atomic commit before taking effect.
:::

---

## 5. Multi-Agent Split Criterion: High Cohesion, Low Coupling

The most common Multi-Agent anti-pattern is organizational role-play: splitting Product Manager, Developer, and QA agents to mirror human org charts. Passing context across artificial personas introduces telephone-game distortion, inflates token cost, and slows delivery.

:::callout{type="thesis" title="The Only Valid Reason to Split Agents"}
Split into multiple agents only when the signal-to-noise gain from knowledge and context isolation strictly outweighs cross-agent communication and serialization overhead. That is equivalent to classic **high cohesion and low coupling**.
:::

:::card-grid{cols=3}
::card{tag="PATTERN 01" title="Read-Path Fan-Out" tone="signal"}
Parallel independent read-only investigations returning distilled findings so raw search noise never floods the coordinator's context.

::card{tag="PATTERN 02" title="Responsibility & Privilege Isolation" tone="emerald"}
Separating builders from clean-context reviewers to remove confirmation bias, or isolating distinct privilege boundaries per domain.

::card{tag="PATTERN 03" title="Disjoint Knowledge Domains" tone="amber"}
Sub-problems requiring massive, mutually interfering domain manuals and toolsets that degrade attention if merged into one context.
:::

Whenever one bounded agent with sharp tools solves the problem cleanly, splitting adds pure coordination tax.

---

## 6. Knowledge Iteration Needs Evaluation Gates and Decay

A knowledge base without admission gates and aging decay accelerates error accumulation rather than learning. Dumping unverified model guesses into long-term memory poisons future runs within weeks. Sustainable knowledge iteration requires two explicit governors:

:::columns{cols=2 ratio="50/50"}
::col{title="Evaluation Admission Gates"}
Every newly extracted rule, precedent, or skill must pass deterministic evidence checks or offline replay benchmarks before entry. Rules that fail to reproduce measurable gains on real samples stay out.

::col{title="Aging & Specificity Pruning"}
Continuously score stored entries by real hit rate and specificity on subsequent tasks, retiring stale notes that stop firing and pruning overly broad rules that match everything without signal.
:::
