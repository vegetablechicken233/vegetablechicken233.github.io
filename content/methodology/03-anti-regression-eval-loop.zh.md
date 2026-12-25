---
slug: anti-regression-eval-loop
order: 3
title: 把踩过的坑焊死在环境里：AI 工程防回归评估闭环
subtitle: 按杠杆率排序的五级防线：架构、类型、自解释检查、自动化测试与文档
summary: 探讨为什么单靠「往规则文件里追加提醒」终会失效，以及如何把真实故障转化为低成本、高信号的离线评测与静态拦截规则。
category: evaluation
tags: [Evaluation, Anti-Regression, DX, Quality]
readingTime: 6 min
featured: false
updatedAt: 2026-12-12
---

> **内容模板提示**：本文位于 `content/methodology/03-anti-regression-eval-loop.zh.md`，可直接替换为你自己的真实复盘或评测方法论。

## 为什么「多写一条规则文档」是最弱的防线

在 AI 辅助开发里，每次出现一类失误，最本能的反应是在 `AGENTS.md` 或 Prompt 里加一句「请务必注意不要犯 X 错误」。

但随着规则堆积到上百行，指令之间开始稀释与冲突，模型依然会在长上下文压力下复犯旧错。真正可持续的做法，是按**约束强度从高到低**逐级尝试：

1. **改架构**：让错误状态在结构上无法表达（例如把内容与组件解耦，让加载器自动校验字段缺省值）。
2. **用类型约束**：把隐式约定收紧到 TypeScript / Go 的编译期类型系统。
3. **写带修复指引的检查**：在静态检查报错里直接给出正确改法，模型一次就能修正。
4. **沉淀防回归测试 / Eval**：用真实的旧故障构造最小用例，先确认旧错会红，再验证修复后变绿。
5. **最后才补文档**：文档只留给机器无法自动判断的业务背景与取舍理由。

## 最小可落地的 Eval 数据结构

不需要一上来就搭重型评测平台。把每次真实线上或自测踩坑沉淀为一条轻量 JSON / YAML 样例，就已经能拦住 80% 的能力退化：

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

## 持续演进的信号

衡量一个防回归闭环是否健康，只需要看一个朴素指标：**过去 30 天里，你有没有因为同一类原因第二次纠正 Agent？** 当答案稳定保持为「没有」，说明你的工程环境正在复利生长。
