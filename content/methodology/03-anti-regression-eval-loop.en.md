---
slug: anti-regression-eval-loop
order: 3
title: "Welding Failures Out of the Environment: Anti-Regression Eval Loops"
subtitle: A five-tier defense hierarchy ordered by leverage—architecture, types, self-explaining lints, automated evals, and docs last
summary: Why appending reminders to instruction files eventually saturates, and how to turn real failures into low-cost, high-signal static guards and regression eval cases.
category: evaluation
tags: [Evaluation, Anti-Regression, DX, Quality]
readingTime: 6 min
featured: false
updatedAt: 2026-12-12
---

> **Template Note**: Source file at `content/methodology/03-anti-regression-eval-loop.en.md`. Replace with your own evaluation case studies anytime.

## Why Appending Another Prose Rule Is the Weakest Defense

Whenever an agent slips up, the reflex is to append one more line to `AGENTS.md` or a system prompt: *"Always remember never to do X."*

Once rules bloat past a few dozen lines, instructions dilute one another and models repeat the exact same mistake under long-context pressure. Sustainable engineering climbs a **strict leverage ladder**:

1. **Change the Architecture**: Make invalid states structurally unrepresentable (for instance, auto-validating content loaders with explicit fallbacks).
2. **Tighten the Type System**: Push implicit conventions into compile-time TypeScript or Go invariants.
3. **Add Self-Explaining Checks**: Write lints or CI assertions whose error message states the exact fix.
4. **Capture Regression Tests / Evals**: Reproduce the real failure first—verify the check fails on the old bug before turning green.
5. **Document Last**: Reserve prose for architectural trade-offs and context machines cannot check.

## A Minimal Eval Fixture That Pays Dividends Immediately

You do not need a heavy platform on day one. Saving each real failure as a compact, reproducible fixture prevents 80% of silent regressions:

```json
{
  "case_id": "bilingual-frontmatter-fallback-001",
  "origin": "Missing EN companion file caused empty card title",
  "input": { "slug": "draft-note", "locales_present": ["zh"] },
  "expected": {
    "fallback_locale": "zh",
    "renders_without_throw": true,
    "searchable_in_cmdk": true
  }
}
```

## The Only Metric That Matters

A healthy anti-regression loop answers one simple question: **In the past 30 days, have you corrected the same class of mistake twice?** When the answer stays "no," your engineering environment is compounding.
