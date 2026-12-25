---
slug: eval-guard-studio
order: 4
title: EvalGuard Studio
tagline: 多模型交叉评审与双视口视觉回归验收工作台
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

> **项目模板提示**：本项目为预置样例（`content/projects/04-eval-guard-studio.zh.md`），可用于替换为你自己的评测平台、内部工具或设计系统项目。

## 背景与痛点

单模型自审容易陷入确认偏误，而纯文本 Diff 又无法发现前端排版裁切、暗色模式对比度不足、移动端横向溢出等真实视觉缺陷。

## 核心能力

- **异构模型交叉评审**：把同一份设计方案或代码 Diff 交给独立上下文的多个模型并行质询，自动聚合分歧点与证据引用。
- **双视口实景巡检**：固定 1440×900 桌面端与 390×844 移动端自动截图，与标杆基线同屏比对。
- **零侵入接入**：通过标准 CLI 与 Markdown 报告输出，无缝接入本地开发与 GitHub Actions 流水线。
