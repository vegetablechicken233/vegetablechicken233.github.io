# 内容维护与出版速查指南

本仓库采用**代码与内容彻底解耦**的设计，定位为**面向 AI 系统工程与 Harness 架构的交互式技术专著（Interactive Technical Monograph）**。视觉延续 Dieter Rams 90 / 8 / 2 暖纸灰、哑光石墨与克制赤陶铜配色，支持浅/深双主题、中英双语与 `⌘K` 全站检索。

所有个人定位、首屏范式对比、工程能力闭环与长文内容都集中在 `content/` 目录。

---

## 1. 维护个人资料与能力闭环

编辑 [`content/profile.ts`](./content/profile.ts)：

| 字段路径 | 控制内容 | 说明 |
|---|---|---|
| `name` / `handle` / `githubUrl` / `siteUrl` | 顶栏署名、GitHub 链接与页脚信息 | 仅放公开个人标识 |
| `hero.*` & `hero.comparison` | 首屏双阶标题、个人定位与右侧范式对比模拟器 | 支持动态切换两种工程范式推演 |
| `methodologyLoop` | AI 方法论四步水平闭环图与反模式对比 | 点击四步节点切换右侧三栏面板 |
| `metrics` | 能力区顶部的 4 项抽象工程事实指标卡 | 支持 `prefix`、`NumberTicker` 与双语 `unit` |
| `capabilities` | 4 个工程能力维度与方法论/系统证据关联 | 通过 `relatedArticleSlugs` 与 `relatedProjectSlugs` 建立点击直达闭环 |

---

## 2. 维护三篇方法论长文

目录：`content/methodology/`

Vite `import.meta.glob` 自动发现所有 `*.zh.md` 与 `*.en.md`。当前结构为三篇系统性方法论长文：

- `01-harness-workflow-loop-multiagent.{zh,en}.md`（分类：`harness`）
- `02-ai-native-sdlc-agent-mesh.{zh,en}.md`（分类：`orchestration`）
- `03-personal-ai-engineering-os.{zh,en}.md`（分类：`evaluation`）

YAML frontmatter 示例：

```markdown
---
slug: harness-workflow-loop-multiagent
order: 1
title: 文章中文标题
subtitle: 一句话副标题，展示在阅读弹窗顶部和 ⌘K 检索副文本
summary: 专栏卡片上展示的 2–3 行核心论点摘要。
category: harness        # 可选值：harness | orchestration | evaluation
tags: [Agent Harness, Workflow, Multi-Agent]
readingTime: 12 min
featured: true
updatedAt: 2026-12-25
---
```

---

## 3. 维护三个核心系统架构剖析

目录：`content/projects/`

采用「一个核心项目 = 一篇深度架构长文」的结构：

- `01-durable-agentic-runtime.{zh,en}.md`（`category: runtime`, `previewType: runtime`）
- `02-postmortem-risk-flywheel.{zh,en}.md`（`category: flywheel`, `previewType: flywheel`）
- `03-near-lossless-context-compaction.{zh,en}.md`（`category: context`, `previewType: compaction`）

YAML frontmatter 支持 `externalLinks` 字段挂接已公开发表的外部文章（格式为 `"链接标题 | https://..."`）：

```markdown
---
slug: durable-agentic-runtime
order: 1
title: 长程任务声明式交付运行时（Durable Agentic Runtime）
tagline: 一句话概括系统核心架构价值
category: runtime        # 可选值：runtime | flywheel | context
featured: true
highlightMetric: 0 模型直写路径
techStack: [Durable Runtime, Command Queue, Level-Triggered Node, Full-Stack Replay]
repoUrl: ""
demoUrl: ""
externalLinks:
  - "公开实践长文：跨昼夜任务 Harness 实践 | https://mp.weixin.qq.com/s/GsVimos8OtvgzbIdm4ppow"
coverImage: ""
previewType: runtime     # 可选值：runtime | flywheel | compaction
status: Production Architecture
---
```

---

## 4. 校验与构建

```bash
# 类型检查 + 生产构建（自动生成 dist/404.html）
pnpm typecheck && pnpm build

# 本地预览生产构建产物
pnpm preview
```
