---
slug: near-lossless-context-compaction
title: Agent 运行时的近无损上下文压缩设计
subtitle: 围绕 YEF 替换不变式、规则旁路保真与无锁 CRDT 合并治理长会话上下文
summary: 简单头部截断会在长会话里导致约束遗忘、工具配对撕裂和同步卡顿。本文整理了一套近无损上下文压缩设计：以 YEF 单边界不变式为约束，用 5 层 SPI 拆分机制与策略，并通过规则旁路与无锁 CRDT 合并保证信息不丢不回退。
date: 2026-12-15
category: systems
tags: [Context Engineering, Compaction, CRDT, Runtime]
readingTime: 8 min
featured: true
---

:::fact-strip
- HC0–HC15 | 16 条压缩硬约束全部写进 fail-fast 运行时断言与单测
- 5 层 SPI | 固定安全机制与可插拔调度策略严格隔离
- 70% / 85% | 异步 soft 与同步 hard 双档水位，常见路径零主线程延迟
- 0 分布式锁 | 跨实例基于 Append-Only 日志与 CRDT 单调 Join 无锁收敛
:::

## 1. 为什么简单头部截断在长会话里必然失效

当一个 Agent 连续调用几十次工具、读取大段日志并跨多轮迭代时，上下文窗口很快撞上上限。多数框架默认从尾部倒序累加 Token、装不下就把头部老消息整条丢弃，在真实负载下会稳定引发三类故障：

:::card-grid{cols=3}
::card{tag="FAILURE 01" title="早期约束静默失忆" tone="rose"}
任务开局定下的关键决定、禁区条件与已排除的错误方向毫无提示地被截走，模型开始反复踩进同一个旧坑。

::card{tag="FAILURE 02" title="撕裂工具配对报 API 400" tone="amber"}
截断边界恰好落在 `assistant(tool_use)` 与对应 `tool_result` 之间，下游模型接口直接因消息结构非法中断整轮任务。

::card{tag="FAILURE 03" title="缺 413 兜底与同步卡顿" tone="neutral"}
超大工具输出触发 HTTP `413` 缺少确定性降级手段，或每次逼近上限都同步阻塞调模型做摘要，拖慢主对话十几秒。
:::

为替代零散截断补丁，该设计构建了一套**近无损上下文压缩引擎**，以明确的不变式与五层 SPI 管道治理长会话。

---

## 2. 核心主不变式：YEF 压缩替换不变式

整套引擎收敛在一条核心公式——**YEF 压缩替换不变式（HC0）**：假设原始事件序列为 `A B C D E F`，旧区间 `A B C D` 压缩为结构化摘要 `Y` 后，最终送给模型的上下文序列**必须精确等于 `Y E F`**。

![图 1 YEF 单边界压缩替换不变式与防撕裂读安全界](/images/diagrams/yef-compaction-invariant.zh.svg)

*图 1 YEF 单边界压缩替换不变式（HC0）：单一光标驱动覆盖、过滤与裁剪安全界。*

:::card-grid{cols=2}
::card{tag="PROPERTY 01" title="不重复（No Duplication）" tone="emerald"}
已归入摘要 `Y` 的历史片段不再以原文重复出现在保留尾段 `E F` 中。

::card{tag="PROPERTY 02" title="无缺口（No Gap）" tone="signal"}
摘要 `Y` 的覆盖终点与 `E` 的起点在 `compressedUntilPosition` 处严丝合缝，中间不漏消息。

::card{tag="PROPERTY 03" title="严格保序（Order Preservation）" tone="neutral"}
所有保留消息与摘要槽位严格遵守原始事件序，不因异步并发打乱轮次先后。

::card{tag="PROPERTY 04" title="单边界原子可见（Atomic Visibility）" tone="amber"}
摘要覆盖范围、历史过滤边界与截断水位统一由同一单调位置驱动；摘要未就绪时回退原始视图，绝不暴露「半截摘要 + 半截原文」。
:::

:::callout{type="thesis" title="只写在注释里的不变量早晚会被重构破坏"}
围绕 `HC0`，引擎进一步形式化了 **15 条可执行硬约束（HC1–HC15）**，涵盖双向工具配对完整性、防死循环降级、不可变快照隔离与物理裁剪安全界，全部固化为代码中的 fail-fast 运行时断言与对应单测。
:::

---

## 3. 五层单一职责 SPI：安全机制与调度策略分离

为同时适配短平快问答、跨小时编码与高频工具巡检，引擎将「不变的安全机制」与「随场景变化的策略」拆为五层单一职责 SPI：

:::layers{direction="down" scale="请求流向：策略切分 → 纯同步压缩 → 异步编排 → 最终出口兜底"}
::layer{level="SPI 1" title="BoundaryStrategy（边界策略）" tone="neutral"}
仅负责计算 `cutoff` 边界与 `splitTurn` 切分点，不触碰摘要生成。内置「按尾部 Token 预算贪心保留」与「按最近完整轮次保留」两种策略。

::layer{level="SPI 2" title="Compactor.compact()（纯同步压缩管线）" tone="signal"}
无锁、无并发副作用的确定性变换：算边界 → 裁剪旧段 → 分块增量摘要 → 规则旁路硬事实提取 → 产出 `CompactionMeta`。

::layer{level="SPI 3" title="CompactionTrigger（三档触发器）" tone="amber"}
固定输出 :badge[NONE]{tone="neutral"}、:badge[ASYNC]{tone="amber"} 或 :badge[SYNC]{tone="rose"}，`soft`/`hard` 阈值可插拔，统一收口 `4+1` 触发入口（Turn 入口、工具注入后、413 溢出、内置 `/compact` 与超轮次阈值）。

::layer{level="SPI 4" title="ContextEngine（异步并发编排）" tone="neutral"}
独占异步调度、有界线程池、Single-Flight 去重与并发结果仲裁，保护底层 `Compactor` 保持无锁纯净。

::layer{level="SPI 5" title="MessageSanitizer（出口结构兜底）" tone="emerald" highlight=true}
位于请求最终出口，仅在出站视图删除孤儿 `tool_use` 或 `tool_result`，绝不反向污染写入侧事件源。
:::

这种切分让单测与排障大幅减负：测试边界算法无需启动线程池，测试异步仲裁无需真调模型，上游自定义策略即便算错边界，出口 `MessageSanitizer` 仍能兜住 API 结构合法性。

---

## 4. 规则旁路保真：不经 LLM 的硬事实通道

无论提示词写得多细，让大模型用自然语言总结三十轮排障对话，模型天然倾向于润色与概括，极易把**精确错误栈行号、修改过的文件绝对路径与工作区硬约定**概括丢失。引擎因此将摘要 `Y` 拆成互补的双轨结构：

:::compare{verdict="软叙事交给增量摘要，硬事实交给零模型介入的确定性提取器，两者同框装配。"}
::left{title="增量双层叙事摘要（LLM）" badge="保留目标与脉络" tone="signal"}
- 同时维护跨轮次目标结论（`CROSS_TURN`）与单轮长工具链中间态（`IN_TURN`）
- 新压缩在前序摘要基础上增量合并，抑制信息逐代失真

::right{title="确定性规则旁路（Bypass Extractors）" badge="零 LLM 介入" tone="emerald"}
- 纯代码扫描被压缩区间，原样提取三类高价值硬事实并拼入摘要
- 不依赖模型注意力，100% 保真精确报错、路径与约束
:::

:::card-grid{cols=3}
::card{tag="BYPASS 01" title="近期工具失败栈" tone="rose"}
原样保留报错码、失败命令与截断后的核心异常栈，防止模型失忆后重复撞向同一报错。

::card{tag="BYPASS 02" title="已读 / 已改文件清单" tone="signal"}
自动去重并明确区分只读探查与实际写入，让模型始终掌握工作区的真实改动面。

::card{tag="BYPASS 03" title="可配置工作区规则" tone="emerald"}
将当前任务的硬性约定原样透传，不随对话拉长被稀释改写。
:::

:::callout{type="note" title="空源即省略（Omit on Empty）"}
所有旁路提取器严格遵守「空源即省略」：若当前被压缩区间未出现失败栈或文件改动，摘要里不插入任何空占位标题，保持上下文高信噪比。
:::

---

## 5. 异步无锁并发与「不丢消息」证明

为实现**常见路径零主对话延迟**，触发器将上下文水位划分为三档并配置差异化降级语义：

:::tabs
::tab{label="NONE (< 70%)"}
处于安全水位 :badge[NONE]{tone="neutral"}，不触发压缩，直接装配原始会话记录，主对话零额外延迟。

::tab{label="ASYNC / soft (70%–85%)"}
进入异步档 :badge[ASYNC]{tone="amber"}，在后台有界线程池中对**不可变事件快照**执行摘要。关键防坑：**严禁配置 `CallerRunsPolicy`**，避免队列满时在毫无察觉下退化为调用线程同步阻塞；`soft` 档任何失败均严格 `noop`，不影响本轮返回。

::tab{label="SYNC / hard (≥ 85% / 413)"}
触发同步安全网 :badge[SYNC]{tone="rose"} 立刻回收空间。若摘要模型本身超时或不可用，禁止原样重试陷入死循环，强制走确定性降级截断并经 `MessageSanitizer` 修复配对后继续推进。
:::

### 跨实例无锁仲裁与物理裁剪安全界

在多实例水平扩展集群中，同一会话的连续请求可能落到不同节点：异步摘要晚归、另一节点已抢跑同步压缩都是常态。该设计**彻底放弃分布式锁**，将压缩记录以只追加方式写入共享日志，由 CRDT 单调 Join 在读路径无锁收敛，并将物理裁剪解耦至安全不等式保护下：

:::stepper{title="多实例并发压缩：CRDT 单调 Join 与防撕裂读裁剪演练"}
::frame{label="1. 多节点竞速写入" state="Node A (ASYNC): pos=40[amber] | Node B (SYNC): pos=55[signal] | Lock: NONE[emerald]"}
实例 A 的异步压缩（覆盖至 40）与实例 B 的同步压缩（覆盖至 55）乱序追加到共享会话日志，全程零分布式锁，无孤儿锁风险。

::frame{label="2. CRDT 单调 Join 收敛" state="merge(40, 55): pos=55[emerald] | 满足: 交换/结合/幂等[signal] | 回退: IMPOSSIBLE[emerald]"}
任意读取或回放节点执行单调合并函数，严格选取 `compressedUntilPosition` 最大的有效摘要。无论到达顺序或时钟漂移如何，所有读取方均无锁收敛至 `pos=55` 且覆盖界永不回退。

::frame{label="3. 防撕裂读安全裁剪" state="pruningPos: 60[amber] | activeSummaryPos: 55[signal] | effectivePruning: min=55[emerald]"}
后台物理回收原文前先计算安全不等式 `min(pruningPosition, activeSummary.compressedUntilPosition)`，仅清理严格早于 `55` 的原文。即便遭遇跨分片撕裂读，也不会出现「原文已删但对应摘要尚未可见」的消息黑洞。
:::

:::details{title="展开查看无锁仲裁与裁剪安全界核心代码（TypeScript）" kind="code" open=false}
:::code-group
```ts title="CRDT 单调 Join 仲裁"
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

```ts title="物理裁剪防撕裂读不等式"
// 仅允许物理回收严格早于 effectivePruningPosition 的历史原文
const effectivePruningPosition = Math.min(
  pruningPosition,
  activeSummary.compressedUntilPosition
)
```
:::
:::
