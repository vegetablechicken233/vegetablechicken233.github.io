---
slug: harness-workflow-loop-multiagent
title: Harness、Workflow 与 Multi-Agent：生产 Agent 的工程边界
subtitle: 为什么决定生产可靠性的往往不是更大的模型，而是模型外层的确定性工程壳层
summary: 从第一性原理拆解 Agent = LLM + Harness 的工程边界：输入侧的渐进知识披露、输出侧的三条控制原则、Workflow 与 Agent Loop 的嵌套分工、Multi-Agent 的高内聚低耦合拆分标尺，以及带评测准入闸门与老化淘汰的知识迭代。
date: 2026-11-28
category: methodology
tags: [Agent Harness, Workflow, Agent Loop, Multi-Agent]
readingTime: 9 min
featured: false
---

:::quote{label="核心前提" cite="Agent = LLM + Harness Engineering"}
大模型只是推理引擎，本身并不是生产系统。决定一个 Agent 能否走出 Demo、在真实业务里稳定运行的，往往不是更大的模型，而是模型外层的确定性工程壳层——Harness Engineering。
:::

![图 1 生产级 Agent 工程全景：渐进披露输入、受控执行核与带闸门知识迭代](/images/diagrams/production-agent-landscape.zh.svg)

*图 1 生产级 Agent 工程全景：输入侧四层渐进披露、外层确定性骨架嵌套受控推理核、以及带准入与老化机制的知识迭代。*

## 1. 把裸模型变成生产 Agent 的六件确定性基础设施

生产 Agent 出错（漏看状态、调错接口、长任务迷失方向）时，常见误判是「等下一代更聪明的模型」或继续往系统提示词里塞长篇说教。实际上，把一个概率推理模型变成可靠的生产协作者，需要先把外层六件确定性设施建扎实：

:::card-grid{cols=3}
::card{tag="01 CADENCE" title="巡航节奏" tone="neutral"}
明确何时唤醒、何时等待外部事件，以及单轮执行多少步必须收敛收口。

::card{tag="02 STATE" title="权威世界视图" tone="signal"}
每轮从权威事实源重读最新状态，不轻信滚动聊天记录里陈旧的上下文记忆。

::card{tag="03 ACTIONS" title="业务粒度动作" tone="emerald"}
将底层原子写接口收口为自带业务不变量与前置校验的领域意图原语。

::card{tag="04 TRUST" title="输入信任边界" tone="amber"}
清晰隔离不可信外部输入、只读观察事实与网关注入的不可伪造调用者身份。

::card{tag="05 EFFECTS" title="可持久副作用" tone="signal"}
所有外部写操作均绑定幂等键、Outbox 登记与可恢复的异步状态流转。

::card{tag="06 REPLAY" title="可观测与回放" tone="neutral"}
完整留存每轮看到的事实与决策依据，支持在离线有状态回放台架里确定性重演。
:::

这六件设施做扎实后，中等尺寸模型即可跑出高可靠性；反之，缺少 Harness 保护时，越强的模型只会在不可控副作用里成倍放大出错半径。

---

## 2. 输入侧：知识载体与渐进式披露

Prompt、RAG、Memory、Skill、知识图谱与微调并非对立路线，从第一性原理看，它们只是**知识在不同存储介质、粒度与注入时机上的工程载体**：

| 知识载体 | 典型粒度 | 注入时机 | 注意力保证 | 核心权衡 |
| --- | --- | --- | --- | --- |
| **常驻 Prompt / 根规范** | 最高优先级底线与边界 | 每轮无条件装载 | :badge[ALWAYS]{tone="amber"} | 写多必稀释注意力，须严格限幅 |
| **Skill / 按需 SOP** | 特定任务的流程与判断框架 | 命中场景时按需加载 | :badge[ON-DEMAND]{tone="neutral"} | 依赖模型触发，适合人在场探索 |
| **RAG / 领域知识库** | 细粒度文档片段与历史案例 | 检索召回并核验后注入 | :badge[RETRIEVED]{tone="neutral"} | 精度取决于召回与去噪，忌盲目堆量 |
| **权威任务视图 / 工具返回** | 此刻的实时事实与动态约束 | 工具调用即时进入焦点 | :badge[GUARANTEED]{tone="emerald"} | 只要调用就必被看见，最适合承载实时规则 |

:::callout{type="thesis" title="输入工程的难点从来不是塞满百万窗口"}
上下文是有限的注意力预算，任何一轮喂给模型的无关信息都在挤占理解关键约束的带宽。输入侧的核心目标是用**渐进式披露**（Progressive Disclosure）同时做到「体系里存得全」与「每一轮看得准」。
:::

---

## 3. 输出侧：Harness 控制的三条工程原则

模型擅长模糊理解、多源归因与候选方案起草，但不擅长零失误执行硬规则。输出侧约束收束为三条清晰原则：

:::card-grid{cols=3}
::card{tag="PRINCIPLE 01" title="确定性分工" tone="signal"}
数学计算、状态机合法迁移、权限裁决、幂等防重、超时熔断与证据逐字比对一律交给确定性代码；模型只处理难以穷举的非结构化理解与提案。

::card{tag="PRINCIPLE 02" title="领域意图解释器" tone="emerald"}
拒绝透传零散 CRUD 接口并在提示词里叮嘱调用顺序。把工具收口为高内聚业务动作，由代码统一兜住参数归一化、前置条件与权限矩阵。

::card{tag="PRINCIPLE 03" title="反向引导（栏杆 + 路标）" tone="amber"}
把规则从遥远的静态提示词搬到动态工具返回里：带清查询范围、草稿与归档区分及合法下一步，拒绝非法调用时在报错里直接写明正确改法。
:::

:::quote{label="安全铁律" cite="输出侧边界"}
生产安全的核心不是祈祷模型别犯错，而是从接口与架构上让它压根没有犯错的能力。
:::

---

## 4. Workflow 与 Agent Loop 的嵌套边界

行业里常有「一切皆 Agent Loop、不再需要 Workflow」的说法，这本质上把「人在场交互」误当成了「生产系统全貌」。两者并非替代关系，而是清晰的职责分工与嵌套协作：

:::compare{verdict="Workflow 管骨架、持久性与硬约束；Bounded Agent Loop 嵌入受控边界内做理解、诊断与提案。"}
::left{title="Skill 与开放式 Agent Loop" badge="人在场探索" tone="signal"}
- 甜蜜点在于排查陌生故障、草拟技术方案与临时综合多源证据
- 人类随时在旁纠偏，动态探索的灵活性收益大于确定性成本
- 无人值守下直接操作长程状态与不可逆副作用极易失控

::right{title="Deterministic Workflow / Runtime" badge="跨天后台骨架" tone="emerald"}
- 承担定时触发、Webhook 驱动、跨昼夜等待、多平台核对与 Outbox 异步派发
- 统一守住状态机与 DAG 依赖、权限审批门禁与确定性回滚
- 生产系统大部分真实推进发生在无人对话的后台周期里
:::

:::layers{direction="down" scale="嵌套边界：外层确定性骨架包裹内层受控推理"}
::layer{level="OUTER" title="Deterministic Workflow / Durable Runtime（外层硬骨架）" tone="emerald" highlight=true}
持有权威任务状态、DAG 依赖拓扑、权限与审批门禁、Outbox 异步可靠投递以及可回放审计日志。

::layer{level="INNER" title="Bounded Agent Loop（受控智能单元）" tone="signal"}
仅在授权边界内读取权威现场、诊断异常并生成结构化改单或操作提案，不直接触碰外部写接口。

::layer{level="GATE" title="LLM Proposes, Deterministic Code Disposes（裁决闸门）" tone="amber"}
所有提案须经确定性代码完成影响预览、语义指纹校验、权限核对与单次原子提交后方能生效。
:::

---

## 5. Multi-Agent 的拆分标尺：高内聚、低耦合

最常见的 Multi-Agent 反模式是照搬人类组织架构硬拆「产品 Agent / 开发 Agent / 测试 Agent」来回传话——上下文在角色间转述失真，Token 成本暴涨，交付反而变慢。

:::callout{type="thesis" title="Multi-Agent 的唯一拆分标尺"}
只有当「知识与上下文隔离带来的信噪比收益」明确大于「跨 Agent 通信与序列化损耗」时，才值得拆分。这与传统软件工程的**高内聚、低耦合**完全等价。
:::

:::card-grid{cols=3}
::card{tag="PATTERN 01" title="读路径并行扇出" tone="signal"}
多个互不依赖的只读调研方向并行探索，只把精炼结论汇总回主控，防止海量原始检索撑爆主上下文。

::card{tag="PATTERN 02" title="职责与权限硬隔离" tone="emerald"}
执行者与独立评审者隔离上下文以消除「自己审自己」的确认偏误，或为不同领域 Agent 划定互不越界的工具与权限面。

::card{tag="PATTERN 03" title="专有知识域隔离" tone="amber"}
当子问题依赖截然不同且篇幅庞大的领域手册与工具集、混在同一上下文会互相污染注意力时再做拆分。
:::

能用边界清晰、工具精良的单 Agent 解决的问题，没必要为了多智能体而强行拆分。

---

## 6. 带评测准入闸门与老化淘汰的知识迭代

没有准入闸门与老化淘汰机制的知识库，写入得越快，错误堆积与规则腐化得越快。把每次对话猜想不加核验地塞进长期记忆，几周内就会被彼此矛盾的过时规则淹没。可持续的知识迭代必须同时装配两道刹车：

:::columns{cols=2 ratio="50/50"}
::col{title="评测准入闸门（Admission Gate）"}
任何新归纳的规则、案例或技能，入库前必须通过确定性证据核验或离线回放基准验证；不能在真实样本上稳定复现收益的条目，一律不予准入。

::col{title="老化与区分度淘汰（Decay & Pruning）"}
持续追踪每条知识在后续任务中的命中率与区分度：长期不再触发的陈旧经验自动老化退出，什么场景都能勉强套上的宽泛规则自动降权清理。
:::
