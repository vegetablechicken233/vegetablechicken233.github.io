---
slug: multi-agent-context-boundaries
order: 2
title: 多 Agent 协作与上下文边界设计
subtitle: 什么时候该拆分并行 Worker，什么时候单 Agent 反而更快更稳
summary: 围绕工作树隔离、只读调研与写路径分离、协调者交接协议三个核心问题，总结多 Agent 协同在复杂研发任务里的实用设计模式。
category: orchestration
tags: [Multi-Agent, Context Engineering, Architecture, Orca]
readingTime: 7 min
featured: true
updatedAt: 2026-12-18
---

> **内容模板提示**：本文位于 `content/methodology/02-multi-agent-context-boundaries.zh.md`，替换即可更新页面与 `⌘K` 索引。

## 多 Agent 不是「人多力量大」，而是「注意力隔离」

把一个复杂任务盲目拆成五个 Agent 同时改同一个目录，通常会收获五倍的合并冲突和互相覆盖。真正需要引入多 Agent 的前提只有两个：

- **上下文隔离收益大于通信成本**：例如独立模块开发、异构模型交叉评审、或大范围只读代码考古。
- **写边界可清晰切分**：每个 Worker 拥有独立 Worktree 或互不重叠的文件所有权。

## 三条核心边界原则

### 原则一：读路径广度并行，写路径边界收口

调研、日志检索、接口溯源属于天然无副作用的只读工作，可以交给多个只读子任务并行扇出，最终只向主协调者返回精炼后的证据与行号引用——主上下文永远保持干净。

### 原则二：交接物必须带「目标、约束、产物路径」

给 Worker 派发任务时，避免只丢一句模糊口号。标准任务简报至少包含四项：

```yaml
dispatch_brief:
  objective: "实现双语 Markdown 内容加载器并覆盖 frontmatter 容错"
  owned_paths:
    - "src/lib/frontmatter.ts"
    - "src/lib/content.ts"
  invariants:
    - "零 Node Buffer 依赖，确保 Vite 浏览器产物可运行"
    - "新增 .zh.md / .en.md 自动发现，无需修改组件代码"
  done_when:
    - "pnpm typecheck && pnpm build 均退出码 0"
```

### 原则三：让异构视角做评审，而不是同构复读

同一个模型在刚写完的代码上很容易产生确认偏误。把最终 Diff 交给另一个完全独立上下文的 Reviewer（仅给目标、规范与 Diff，不喂实现过程中的纠结历史），往往能在几分钟内抓出隐蔽的边界漏洞与状态竞争。

## 结语

设计多 Agent 协作和设计微服务其实一脉相承：**边界划对了，系统自然解耦且可观测；边界划错了，只会把单机难题变成分布式事故。**
