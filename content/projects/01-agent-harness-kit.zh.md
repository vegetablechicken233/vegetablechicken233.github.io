---
slug: agent-harness-kit
order: 1
title: Agent Harness Kit
tagline: 面向真实研发仓库的可验证多 Agent 执行与验收底座
category: ai-agent
featured: true
highlightMetric: 94% 合并前拦截率
techStack: [TypeScript, Multi-Agent, Eval Gates, Playwright, CLI]
repoUrl: https://github.com/vegetablechicken233
demoUrl: https://vegetablechicken233.github.io
coverImage: ""
previewType: pipeline
status: Active · Template
---

> **项目模板提示**：本项目为预置代表作模板（`content/projects/01-agent-harness-kit.zh.md`），可直接替换为你的核心 AI 平台或工作流项目。

## 背景与痛点

在多模块真实代码库中直接使用 Coding Agent，常见问题不是「写不出代码」，而是：
- 上下文膨胀后遗忘既有业务约束；
- 缺少编译、单测、双视口真实渲染的自动化闭环；
- 一次踩坑靠口头提醒，过两天换一个任务又原样复发。

## 核心架构

`Agent Harness Kit` 在模型外层包裹了一套轻量、确定性的三段式运行框架：

1. **Task Contract Parser**：把需求与非目标约束结构化，注入最小充分上下文。
2. **Worktree Isolation Runner**：按文件边界隔离并行 Worker，读路径扇出、写路径收敛。
3. **Verification Gatekeeper**：强制串行通过 `typecheck → build → real-browser visual audit`，任何一步红灯即输出带修复指引的结构化回执。

```bash
# 运行标准验收闭环
harness verify --gates typecheck,build,visual --viewports 1440x900,390x844
```

## 量化成果

- 复杂跨模块改造的首次验收通过率显著提升，合并前拦截 **94%** 的类型、布局溢出与回归问题；
- 每次真实缺陷自动归档为最小离线 Eval 样例，形成持续复利的防回归资产。
