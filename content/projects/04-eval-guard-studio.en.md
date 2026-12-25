---
slug: eval-guard-studio
order: 4
title: EvalGuard Studio
tagline: Cross-model adversarial review & dual-viewport visual regression workbench
category: ai-agent
featured: false
highlightMetric: 2× Review Precision
techStack: [React 19, Vite, Motion, Visual Diff, Multi-Model]
repoUrl: https://github.com/vegetablechicken233
demoUrl: ""
coverImage: ""
previewType: eval
status: Prototype · Template
---

> **Project Template Note**: Sample template at `content/projects/04-eval-guard-studio.en.md`. Swap with your own evaluation workbench, internal tool, or design-system showcase.

## Problem Statement

Single-model self-review suffers from confirmation bias, while text-only diffs completely miss visual defects like clipped typography, weak dark-mode contrast, or horizontal overflow on mobile screens.

## Core Capabilities

- **Adversarial Multi-Model Review**: Dispatches the same spec or diff to independent models in clean contexts, surfacing concrete disagreements with code evidence.
- **Dual-Viewport Live Visual Audit**: Captures 1440×900 desktop and 390×844 mobile renders side-by-side against craft benchmarks.
- **Zero-Friction CI Integration**: Emits concise Markdown audit reports ready for local iterations or GitHub Actions gates.
