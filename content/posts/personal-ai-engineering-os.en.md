---
slug: personal-ai-engineering-os
title: Notes on a Personal AI Engineering Setup: Layered Knowledge and Guardrails
subtitle: Prefer environment checks over prompt reminders whenever possible
summary: A summary of practical habits accumulated from daily AI-assisted development: a 5-tier anti-regression ladder, 4-tier controlled knowledge with auto-memory disabled, cross-client symlinks with daily offline checks, and real-browser verification.
date: 2026-11-18
category: notes
tags: [Engineering Notes, Anti-Regression, Layered Memory, Workflow]
readingTime: 10 min
featured: false
---

## 1. A Simple Rule: Prefer Environment Checks Over Prompt Reminders

Most engineers working heavily with coding agents hit the same pattern. An agent repeats an avoidable mistake—mixing icon libraries, skipping typechecks, hardcoding long copy into TSX—and the default reflex is to append one more "Please remember to..." line into a global instruction file.

Three months later, the instruction file has grown past a thousand lines of overlapping rules, and the agent still walks straight into the same bug whenever the context grows long.

Over time I settled on one practical habit:

> **When the same class of mistake occurs a second time in a repository, stop merely fixing the instance—upgrade the environment so that class of error cannot quietly slip through a third time.**

When encoding a lesson, I work down a **five-tier anti-regression ladder**, starting from the highest-leverage layer and stepping down only when higher tiers genuinely cannot express the constraint:

| Tier | Mechanism | Concrete Characteristics |
| --- | --- | --- |
| **Tier 1** | **Architecture** | Remove the failure surface structurally (e.g., content-code decoupling, derived FSMs making invalid states unrepresentable) |
| **Tier 2** | **Types & Dependency Guards** | Lock boundaries at compile/CI time (zero-framework domain tests, constrained union types) |
| **Tier 3** | **Self-Explaining Checks & Hooks** | Custom lints, AST checks, or client hooks whose **error message states the exact fix** so agents self-correct on the first pass |
| **Tier 4** | **Automated Tests** | Reproduce the real past bug as a failing test first, then keep it green permanently |
| **Tier 5** | **Prose & Documentation** | Last resort—reserved strictly for collaboration boundaries and decisions invisible in code |

Every newly added check is **verified against a real historical instance of the mistake** to confirm it actually fails loudly.

---

## 2. Four-Tier Controlled Knowledge (With Black-Box Auto-Memory Disabled)

Many AI coding clients turn on opaque "auto-memory" features by default. One of my first setup steps is to **explicitly disable black-box auto-memory across every client**.

Opaque memory has no version control, no expiration triggers, and no easy audit trail. A temporary debugging assumption or a superseded design note silently injected two weeks later can quietly steer a new task off course.

Instead, I keep a transparent **four-tier knowledge structure**:

```
L1  Global Engineering Discipline (single source of truth, symlinked to all clients)
    └─ Cross-repo collaboration boundaries, approval red lines, thinking & writing habits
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

This keeps startup context lean while keeping historical decisions auditable in Git without polluting unrelated tasks.

---

## 3. Cross-Client Setup, Modular Skills, and Daily Offline Self-Checks

I use several coding clients side by side (Claude, Codex, Gemini, OpenCode). Keeping them aligned without drift comes down to three lightweight pieces:

### 1. Single-Source Symlinks & Output Hooks

Global rules and skills live in one canonical directory and distribute via symlinks to every client. Custom **Stop Hooks** automatically verify output conventions instead of relying on repeated reminders.

### 2. Modular Workflow Skills

High-frequency cognitive workflows are packaged as modular skills (adapted from pstack patterns) with explicit triggers:

- **`correct`**: fires on a recurring error class to lock it down the five-tier anti-regression ladder.
- **`recall` / `ketchup`**: reconstructs crisp status and pending decisions from transcripts, Git state, and logs when returning to a multi-day thread.
- **`show-me-your-work`**: maintains a local decision ledger (what changed, why, evidence, outcome) during long or unattended runs for review afterward.
- **`why`**: traces the original commits, reviews, and discussions behind a past design or threshold—separating cited facts, inference, and unknowns.
- **`think-with-me`**: pauses execution before locking an assumption to challenge premises and reframe the real problem independently.

### 3. Daily Offline Self-Checks

Local tooling decays quietly during client auto-updates—auto-memory flips back on, symlinks break, or hooks lose executable bits.

An **offline daily check script** (pure local deterministic checks—**zero LLM calls, zero cost**) verifies symlink integrity, disabled auto-memory flags, hook executability, and skill registries every morning.

---

## 4. Multi-Model Review, Cost Discipline, and Real-Browser Verification

Three everyday habits round out the workflow:

### 1. Cross-Model Review

Different model families have different strengths across architecture planning, UI craft, surgical edits, and edge-case spotting. I run **cross-model review** before locking down complex architectures or whenever two debugging rounds fail to converge—accepting only concrete, locatable counterexamples rather than stacking speculative defensive code.

### 2. Verification & Cost Discipline

Never pay a model to guess or regenerate facts already available in source code, logs, or existing datasets. Zero-cost static checks, unit tests, and deterministic replay cover daily regressions; budgeted live evals run only when prompts, compaction logic, or routing policies actually change.

### 3. Experience-First Live Browser Checks

For any user-facing UI, code diffs alone are never enough:

1. **Anchor on clean references and primitives**: lock visual hierarchy, restrained palette, and typed primitives before writing custom CSS.
2. **Test with real long-form data**: load full bilingual prose, long titles, code blocks, and tables to expose wrapping and overflow early.
3. **Two-round dual-viewport audit**: inspect real screenshots of the production build at both **1440px desktop** and **390px mobile**, fix flaws, and re-capture to confirm.

Nothing in this setup depends on clever prompt tricks—it is mostly classic software engineering hygiene (isolation, types, automated checks, and observability) applied to working with agents every day.
