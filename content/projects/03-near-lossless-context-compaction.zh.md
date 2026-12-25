---
slug: near-lossless-context-compaction
order: 3
title: 生产级 Agent 运行时近无损上下文压缩引擎（Near-Lossless Context Compaction）
tagline: 以 YEF 替换不变式、规则旁路保真与无锁 CRDT 合并重构长程 Agent 上下文治理
category: context
featured: true
highlightMetric: YEF Invariant · HC0–HC15
techStack: [Context Engineering, YEF Invariant, Async CRDT Join, SPI Architecture, Bypass Extractors]
repoUrl: ""
demoUrl: ""
coverImage: ""
previewType: compaction
status: Production Architecture
---

## 1. 为什么简单截断（Truncating）在生产 Agent 里不可用

当一个生产级 Agent 在单次任务里连续调用几十次工具、读取大段日志与配置文件、并跨越多轮交互时，上下文窗口很快会撞上上限。大多数框架提供的默认解法是**从尾部倒序累加 Token，装不下就把头部老消息整条丢弃**。

在真实生产负载下，这种粗糙截断会引发三类灾难性退化：

1. **历史约束静默失忆**：任务早期确立的关键决策、用户补充的禁区条件与已排除的错误方向，在没有任何提示的情况下被悄悄截走，模型开始反复踩同一个坑。
2. **撕裂工具调用配对导致 API 400 崩溃**：如果截断边界恰好落在 `assistant(tool_use)` 与对应的 `tool_result` 之间，下游模型 API 会直接因消息结构不合法报错，整轮任务中断。
3. **缺少溢出兜底与同步卡顿**：面对突如其来的大体积工具输出触发 HTTP `413 Payload Too Large` 时缺乏确定性降级手段；或者每次逼近上限都同步阻塞调用 LLM 做摘要，让用户干等十几秒。

为了彻底解决这一痛点，我们从第一性原理设计了一套**近无损上下文压缩引擎（Near-Lossless Context Compaction Engine）**，用清晰的数学不变式与分层 SPI 替代零散的补丁式截断。

---

## 2. 核心主不变式：YEF 压缩替换不变式（HC0）

整套引擎的设计原点只有一句话——**YEF 压缩替换不变式（Hard Constraint 0, HC0）**：

假设原始对话序列为 `A B C D E F`，当引擎将旧区间 `A B C D` 压缩为结构化摘要 `Y` 后，最终装配提交给模型的上下文序列**必须精确等于 `Y E F`**。

```
原始事件序列:  [Head Pinned]  A   B   C   D  │  E   F  [Current User]
                                 └─────┬─────┘  ▲
                                  压缩为摘要 Y   └── compressedUntilPosition (唯一单边界)
                                       ▼
最终装配窗口:  [Head Pinned]  [Y: Summary + Bypass]  E   F  [Current User]
```

这条看似直观的公式，背后对应四条绝不允许妥协的硬性质：

1. **不重复（No Duplication）**：已经归入 `Y` 的消息片段绝不再以原文出现在 `E F` 中；
2. **无缺口（No Gap）**：`Y` 的覆盖终点与 `E` 的起点严丝合缝，中间不漏掉任何一条消息；
3. **保序（Order Preservation）**：所有保留消息与摘要槽位严格遵守原始事件序；
4. **精确单边界与原子呈现（Single Boundary & Atomic Visibility）**：摘要 `Y` 的覆盖范围、历史过滤器的删除边界、以及截断水位 `cutoff`，全部由同一个单调位置 `compressedUntilPosition` 驱动；且摘要一旦不可用或未完成，就呈现原始视图，绝不暴露「半截摘要 + 半截原文」的撕裂中间态。

围绕 `HC0`，引擎进一步展开了 **15 条硬约束（HC1–HC15）**，涵盖配对完整性、单边界原子切换、防死循环降级、不可变快照隔离与物理裁剪安全界。我们信奉一条工程铁律：**只写在注释里的不变量早晚会被重构破坏**——因此 `HC0–HC15` 全部落地为代码里的 fail-fast 运行时断言与对应单测。

---

## 3. 单一职责的 SPI 管道：机制与策略彻底分离

为了同时服务不同的 Agent 形态（短平快问答、跨小时编码、高频工具巡检），引擎将「固定不变的安全机制」与「因场景而异的调度策略」拆分为五层单一职责的 SPI 管道：

| SPI 层 | 职责边界 | 内置机制 / 可插拔策略 |
|---|---|---|
| **`BoundaryStrategy`** | 仅负责计算 `cutoff` 边界与 `splitTurn` 切分点，绝不触碰摘要生成 | 提供「按尾部 Token 预算贪心保留」与「按最近完整轮次保留」两种策略 |
| **`Compactor.compact()`** | 纯同步、无并发副作用的确定性变换管线 | 串行执行：算边界 → 裁剪旧段 → 分块增量摘要 → 旁路硬事实提取 → 产出 `CompactionMeta` |
| **`CompactionTrigger`** | 固定输出三档决策：`NONE / ASYNC / SYNC` | `soft`/`hard` 阈值可插拔，统一收口 `4+1` 触发入口（Turn 入口、工具注入后、413 溢出兜底、内置 `/compact` 工具、以及超轮次阈值） |
| **`ContextEngine`** | 独占异步编排、有界线程池、Single-Flight 去重与并发结果仲裁 | 保护底层 `Compactor` 保持无锁纯净，消除竞态扩散 |
| **`MessageSanitizer`** | 位于 LLM 请求的最终出口，做双向工具配对完整性兜底 | 只在出口视图删除孤儿 `tool_use` 或 `tool_result`，绝不反向污染写入侧事件源 |

这种分层让单测与排障极其清爽：测试边界算法不需要启动线程池，测试异步仲裁不需要真调模型，而任何上游策略即便写错了边界，最终出口的 `MessageSanitizer` 也能兜住 API 结构合法性。

---

## 4. 规则旁路保真（Bypass Extractors）：不经 LLM 的硬事实通道

实践中我们很快发现一个共性短板：无论提示词写得多仔细，让 LLM 用自然语言总结过去三十轮对话时，模型天然倾向于「润色和概括」——结果往往把**精确的错误栈行号、修改过的文件绝对路径、以及工作区关键约束**给概括丢了。

因此，引擎把摘要拆成「叙事摘要 + 规则旁路」双轨结构：

- **增量双层叙事摘要**：同时维护跨轮次目标与结论（`CROSS_TURN`）以及单轮超长工具调用内的中间状态（`IN_TURN`），新压缩发生时在前序摘要基础上增量合并，避免信息逐代失真。
- **确定性规则旁路提取器（Bypass Extractors，完全不经 LLM）**：通过纯代码扫描被压缩区间，原汁原味提取三类高价值硬事实并拼接进摘要结构：
  1. **近期工具失败栈（Recent Tool Failure Stack）**：保留报错码、失败命令与截断后的核心异常栈，防止模型失忆后重复触发同一报错；
  2. **已读 / 已改文件清单（Touched Files Manifest）**：自动去重并区分只读探查与实际写入，让模型始终清楚当前工作区的真实改动面；
  3. **可配置工作区规则（Workspace Invariants）**：将当前任务的硬性约定原样透传。

所有旁路提取器严格遵守**「空源即省略（Omit on Empty）」**原则——如果某类事实在当前会话里未出现，就不往摘要里塞任何占位标题或废话，保持每一比特上下文的高信噪比。

---

## 5. 异步无锁并发与「绝不丢消息」证明

为了在长对话里做到**常见路径零主对话延迟**，触发器将水位划分为三档，并配置差异化降级策略：

- **`NONE`（< 70%）**：不触发压缩，直接装配原文；
- **`ASYNC / soft`（70% ~ 85%）**：在后台有界线程池中对**不可变事件快照**异步执行摘要。这里有一条关键防坑配置：**明确禁用 `CallerRunsPolicy`**——因为一旦队列满而触发调用方线程执行，异步压缩就会在毫无察觉的情况下偷偷退化为同步阻塞主对话；且 `soft` 档失败时严格 `noop`，不影响当前轮次正常返回。
- **`SYNC / hard`（≥ 85% 或遭遇 `413` 溢出）**：作为同步安全网立刻回收空间；若摘要模型本身超时或不可用，绝不允许原样重试陷入死循环，而是强制走确定性降级截断并经 `MessageSanitizer` 修复配对后继续推进。

### 跨实例无锁仲裁：CRDT 式单调 Join

在多实例水平扩展的生产集群中，同一会话的连续请求可能落到不同节点：可能出现后台异步压缩刚写完、同时另一台机器已经抢跑了同步压缩，或者旧的异步任务晚到。如果为每次压缩引入分布式锁，既拖慢吞吐又极易产生死锁与孤儿锁。

我们的解法是彻底**放弃分布式锁**，将压缩结果以只追加（Append-Only）事件写入共享会话日志，并在所有读/回放路径上采用 **CRDT 式单调 Join 仲裁**——始终严格取 `compressedUntilPosition` 最大的那条有效摘要：

```ts
export function mergeCompactionState(
  a: CompactionRecord | null,
  b: CompactionRecord | null
): CompactionRecord | null {
  if (!a) return b
  if (!b) return a
  // 严格按覆盖单边界取最大值，天然满足交换律、结合律与幂等律
  if (a.compressedUntilPosition !== b.compressedUntilPosition) {
    return a.compressedUntilPosition > b.compressedUntilPosition ? a : b
  }
  return a.createdAt >= b.createdAt ? a : b
}
```

这一单调合并函数天然满足交换律、结合律与幂等律：无论多实例间发生乱序到达、时钟漂移还是 `SYNC` 抢跑，所有读取方最终都会无锁收敛到覆盖范围最广的那份一致视图，且边界绝不回退。

### 物理裁剪与防 Torn-Read 证明

最后，为了防止共享存储无限膨胀，历史原文的物理裁剪（Pruning）与异步压缩彻底解耦，并强制执行一条安全不等式：

```ts
const effectivePruningPosition = Math.min(pruningPosition, activeSummary.compressedUntilPosition)
```

只有严格位于 `effectivePruningPosition` 之前的原文才允许被物理回收。即便读路径遭遇跨存储分片的撕裂读（Torn-Read），也绝不会出现「原文已被物理删掉、但对应摘要还没可见」的消息黑洞——从数学结构上证明了长程上下文治理的**不丢、不重、不回退**。
