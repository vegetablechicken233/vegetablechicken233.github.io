---
slug: personal-ai-engineering-os
order: 3
title: A Personal AI Engineering OS: Layered Knowledge, Anti-Regression Guardrails, and Multi-Model Workflows
subtitle: Never pray with prompts when the environment can enforce the invariant—a battle-tested personal AI engineering setup
summary: Details a personal AI engineering OS built for daily production work: the 5-tier anti-regression ladder, disabling black-box auto-memory in favor of 4-tier controlled knowledge, cross-client symlinks with offline daily self-checks, adversarial multi-model review, and experience-first live verification.
category: evaluation
tags: [Engineering OS, Anti-Regression, Layered Memory, Multi-Model Review]
readingTime: 11 min
featured: true
updatedAt: 2026-12-25
---

## 1. Core Creed: Never Pray With Prompts What the Environment Can Block

Every engineer working intensively with coding agents hits the same wall. An agent repeats an avoidable mistake—mixing icon libraries, skipping typechecks, hardcoding long copy into TSX, or replying in telegraphic fragments—and the default reflex is to append one more line of "Please remember to..." into a global instruction file.

Three months later, the instruction file has ballooned past a thousand lines of contradictory warnings, and the agent still walks straight into the same bug whenever the context grows long.

My personal engineering OS rests on one unforgiving rule:

> **When the same class of mistake occurs a second time in a repository, stop merely fixing the instance—upgrade the environment so that class of error can never pass a third time.**

Every lesson gets encoded down a strict **five-tier anti-regression ladder**, starting from the highest-leverage mechanism and falling down a rung only when higher rungs genuinely cannot express the constraint:

| Tier | Mechanism | Concrete Characteristics |
|---|---|---|
| **Tier 1** | **Architecture** | Eliminate the failure surface structurally (e.g., strict content-code decoupling, derived FSMs making invalid states unrepresentable) |
| **Tier 2** | **Types & Dependency Guards** | Lock boundaries at compile/CI time (zero-framework domain tests, constrained union types) |
| **Tier 3** | **Self-Explaining Checks & Hooks** | Custom lints, AST checks, or client hooks whose **error message states the exact fix** so agents self-correct on the first pass |
| **Tier 4** | **Automated Tests** | Reproduce the real past bug as a failing test first, then lock it green permanently |
| **Tier 5** | **Prose & Documentation** | Last resort—reserved strictly for collaboration boundaries and decisions invisible in code |

Every newly added check must be **verified against a real historical instance of the mistake** to prove it fails loudly—zero untested "paper guardrails."

---

## 2. Four-Tier Controlled Knowledge (With Black-Box Auto-Memory Disabled)

Modern AI coding clients eagerly turn on opaque "auto-memory" features promising to remember your preferences automatically. In serious engineering work, my very first configuration step is to **explicitly disable black-box auto-memory across every client**.

Opaque memory has no version control, no expiration triggers, and no audit trail. A temporary debugging assumption or a superseded architecture note silently injected two weeks later will quietly derail a brand-new task.

In its place sits a transparent, versioned **four-tier knowledge architecture**:

```
L1  Global Engineering Discipline (single source of truth, symlinked to all clients)
    └─ Cross-repo collaboration boundaries, approval red lines, thinking & writing style
       ▼
L2  Repository Root Contract: AGENTS.md (hard cap ≤ 4KB)
    └─ Only mandatory per-session rules absent from code; never copy code details here
       ▼
L3  Git-Tracked Domain Memory: docs/memory/ (one fact per file, NEVER auto-loaded)
    └─ Settled decisions & rationale committed alongside code; searched on demand and verified against current code
       ▼
L4  On-Demand Skills Library (progressive disclosure)
    └─ Reusable high-frequency workflows loaded strictly when a matching task triggers
```

This layering solves two chronic problems at once:
- **Lean startup context**: every fresh session loads only concise L1 discipline plus a ≤ 4KB `AGENTS.md`, preserving context budget for real code and logs.
- **Auditable history without drift**: `docs/memory/` evolves in Git alongside the code and never auto-loads, so old context cannot silently pollute unrelated work; when tracing past decisions, you query it intentionally and verify against current code.

---

## 3. Cross-Client Governance, Skill Workflows, and Daily Offline Self-Checks

I deliberately avoid locking daily work into a single AI vendor, running multiple coding clients (Claude, Codex, Gemini, OpenCode, etc.) side by side. Keeping them coherent without configuration rot relies on three deterministic practices:

### 1. Single-Source Symlinks & Output Stop Hooks

Global rules and skills live in one canonical directory and distribute via symlinks to every client. Custom **Stop Hooks** enforce output hygiene automatically—such as complete clear prose and readable structure—eliminating repetitive manual reminders.

### 2. Adapted pstack Engineering Skill Flows

High-frequency cognitive workflows are packaged as modular skills (adapted from pstack patterns) with explicit triggers:

- **`correct`**: fires on a recurring error class to lock it down the five-tier anti-regression ladder.
- **`recall` / `ketchup`**: reconstructs crisp status and pending owner decisions from transcripts, Git state, and logs when returning to a multi-day thread.
- **`show-me-your-work`**: maintains a local decision ledger (what changed, why, evidence, outcome) during long or unattended runs for post-hoc audit.
- **`why`**: traces the original commits, reviews, and discussions behind a past design or threshold—explicitly separating cited facts, inference, and unknowns.
- **`think-with-me`**: pauses execution before locking an assumption to challenge premises and reframe the real problem independently.

### 3. Daily Offline Environment Self-Checks

Personal AI tooling decays quietly during client auto-updates—black-box memory flips back on, symlinks break, or hooks lose executable bits.

To catch silent drift, I run an **offline daily check & capability acceptance suite** (pure local deterministic scripts—**zero LLM calls, zero spend**). Every morning it verifies symlink integrity, disabled auto-memory flags, hook executability, skill registries, and frontend reference baselines, alerting immediately on any regression.

---

## 4. Multi-Model Seat Roles, Dual-Track Eval, and Experience-First Verification

With the substrate locked down, day-to-day execution on complex work follows three operational habits:

### 1. Heterogeneous Model Seats & Adversarial Review

Different model families shine at different seats—system planning, visual craft, surgical edits, and adversarial edge-case hunting. I invoke **cross-model adversarial review** at two moments:
- Before committing to a high-stakes architecture;
- Whenever two iterations of debugging fail to converge.

The discipline here is restraint: **accept only concrete, locatable counterexamples and real blind spots—never stack speculative layers of defensive bloat just to satisfy a model vote.**

### 2. Dual-Track Verification & Cost Discipline

Follow a strict budget boundary: **never pay a model to guess or regenerate facts already available in source code, logs, or existing datasets.** Zero-cost static checks, unit tests, and deterministic replay guard daily regressions; budgeted live evals run only when prompts, compaction strategies, or routing policies materially change.

### 3. Experience-First Live Browser Verification

For any user-facing interface, guessing layouts from code diffs alone is forbidden:

1. **Anchor on real references and clean primitives**: lock visual hierarchy, restrained palette proportions, and compile-checked interactive primitives before writing custom CSS.
2. **Stress-test with real long-form data**: never validate with two-word placeholders—load full bilingual prose, long headings, code blocks, and tables immediately to expose wrapping and overflow flaws.
3. **Two-round dual-viewport live browser audit**: build the production bundle, inspect real screenshots across both **1440px desktop** and **390px mobile** viewports, fix every alignment, contrast, or overflow flaw, and re-capture to confirm.

Ultimately, a personal AI engineering OS is not about chasing clever prompt tricks—it is translating decades of proven software craft (isolation, types, automated checks, and observability) into a calm, compounding daily workflow for the agentic era.
