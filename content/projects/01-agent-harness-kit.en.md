---
slug: agent-harness-kit
order: 1
title: Agent Harness Kit
tagline: Verifiable multi-agent execution & acceptance harness for real production repositories
category: ai-agent
featured: true
highlightMetric: 94% Pre-Merge Catch
techStack: [TypeScript, Multi-Agent, Eval Gates, Playwright, CLI]
repoUrl: https://github.com/vegetablechicken233
demoUrl: https://vegetablechicken233.github.io
coverImage: ""
previewType: pipeline
status: Active · Template
---

> **Project Template Note**: Sample flagship project at `content/projects/01-agent-harness-kit.en.md`. Replace directly with your flagship AI platform or workflow system.

## Context & Problem

Using coding agents inside real multi-module codebases rarely fails because the model cannot emit syntax. It fails because:
- Context bloat quietly drops existing product invariants;
- Edits ship without automated compiler, test, and real-browser visual loops;
- Lessons remain prose notes instead of structural gates, causing recurring regressions.

## Core Architecture

`Agent Harness Kit` wraps probabilistic reasoning inside a lean, deterministic three-stage shell:

1. **Task Contract Parser**: Converts goals and non-goals into machine-checkable predicates with minimal context overhead.
2. **Worktree Isolation Runner**: Fans out read-only exploration while isolating write ownership across git worktrees.
3. **Verification Gatekeeper**: Enforces `typecheck → build → real-browser visual audit` with self-explaining failure hints.

```bash
# Execute deterministic acceptance gates
harness verify --gates typecheck,build,visual --viewports 1440x900,390x844
```

## Measurable Impact

- Caught **94%** of type, layout-overflow, and regression defects prior to merge;
- Every real failure converts into a compact offline eval fixture, compounding reliability over time.
