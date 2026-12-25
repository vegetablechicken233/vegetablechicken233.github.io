---
slug: verifiable-agent-harness
order: 1
title: 从提示词到可验证 Harness：让 Agent 交付经得起生产检验
subtitle: 为什么决定上限的从来不是单次 Prompt 技巧，而是包在模型外层的确定性工程底座
summary: 系统拆解 AI Agent 在真实代码库中稳定交付的四个工程支柱：输入契约、最小上下文装载、硬门禁验证闭环与失败样本沉淀。
category: harness
tags: [Agent Harness, Verifiable AI, Engineering, SDLC]
readingTime: 8 min
featured: true
updatedAt: 2026-12-20
---

> **内容模板提示**：本文为预置高质量样例文章，位于 `content/methodology/01-verifiable-agent-harness.zh.md`。你可以直接改写正文，或同目录新增 `.zh.md` / `.en.md` 文件自动上线。

## 为什么「调好一句 Prompt」在复杂工程里必然失效

大多数团队第一次把大模型接入研发流时，都会经历同样的曲线：单文件 Demo 惊艳无比，一旦进入 20 万行真实仓库、跨模块改动、多端验收的场景，质量就会断崖式下跌。

根本原因不在于模型「不够聪明」，而在于**把概率性推理直接暴露在了无约束的执行环境里**。

当缺少外层工程底座（Harness）时，Agent 往往同时面临三个结构性问题：

1. **目标边界漂移**：需求描述里的隐含约束没有被转译成可判定的检查项，模型会在实现中悄悄妥协验收标准。
2. **上下文噪音放大**：把整仓目录或冗长历史一股脑塞进上下文，关键信号被稀释，反而诱发局部遗忘。
3. **缺少闭环反馈**：Agent 改完代码后无法看到编译器报错、真实单测结果或浏览器实际渲染画面，只能凭猜测宣称完成。

## 可验证 Harness 的四层架构

我在实践中把 Agent 执行底座收敛为四层职责清晰的结构：

```ts
export interface VerificationGate {
  name: string
  kind: 'static' | 'unit' | 'visual' | 'review'
  command: string
  blocking: boolean
  hintOnFail: string
}

export const DEFAULT_HARNESS_GATES: VerificationGate[] = [
  {
    name: 'TypeScript Strict Check',
    kind: 'static',
    command: 'pnpm typecheck',
    blocking: true,
    hintOnFail: 'Fix all strict type errors before running production build.',
  },
  {
    name: 'Production Bundle Integrity',
    kind: 'static',
    command: 'pnpm build',
    blocking: true,
    hintOnFail: 'Inspect chunk resolution, missing assets, and CSS compilation.',
  },
  {
    name: 'Live Viewport Audit (1440px & 390px)',
    kind: 'visual',
    command: 'verify:screenshots --viewports 1440x900,390x844',
    blocking: true,
    hintOnFail: 'Inspect rendered PNGs against layout alignment and contrast bars.',
  },
]
```

### 1. 契约先行：把模糊诉求翻译为可判定条件

在动手写任何实现之前，先固定三份极简材料：
- **目标与非目标**：明确哪些行为必须保留，哪些改动不在本次范围内。
- **验收命令**：能够直接返回退出码或实景产物的检查命令。
- **高风险操作停顿点**：凡涉及线上数据、外部副作用或不可逆变更，默认挂起等待人工确认。

### 2. 工具优先于自由发挥

凡是能用确定性脚本、AST 查询、结构化 CLI 拿到精确答案的动作，就不让模型靠文本拼接去猜。工具返回值越干净、报错里越直接写明修复方式，Agent 的自我纠错收敛速度就越快。

### 3. 真实产物验收（Real Artifact Verification）

针对前端界面，不以「代码看起来像」作为完成标准，而是拉起真实生产包、在 1440px 桌面端和 390px 窄屏上截出真实渲染图，逐张核对层次、对比度、溢出与交互态。

### 4. 把一次失误变成永久护栏

每次人工介入纠正 Agent，最后一步都不是只修完当前 Bug，而是追问：**能否通过架构调整、类型收紧或一条自定义静态检查，让这类错误在未来永远无法通过门禁？**

## 小结

优秀的 AI 工程实践不是把模型当成黑盒魔法，而是像设计编译器和 CI 系统一样，为概率性智能搭建一层冷静、精密、可观测的确定性外壳。
