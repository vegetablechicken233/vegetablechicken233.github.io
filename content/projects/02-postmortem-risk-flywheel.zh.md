---
slug: postmortem-risk-flywheel
order: 2
title: 故障复盘与先例风险召回双闭环系统（Postmortem & Risk Flywheel）
tagline: 六边形干净核心、衍生状态机与 DDD 工具层驱动的一体双闭环风控数据飞轮
category: flywheel
featured: true
highlightMetric: Clean Core · Derived FSM
techStack: [Data Flywheel, Hexagonal Clean Core, Derived FSM, Transactional Outbox, DDD Tooling]
repoUrl: ""
demoUrl: ""
coverImage: ""
previewType: flywheel
status: Production Architecture
---

## 1. 一体双闭环数据飞轮：匹配先例，而非发明风险

绝大多数工程团队并不缺事故复盘文档，也不缺上线前的评审清单；真正缺失的，是把「昨天线上流过的血」稳定转化为「今天合入前拦截」的闭环机制。传统做法要么把复盘锁死在文档库里再无人翻阅，要么在评审阶段直接让大模型看一眼需求文档去「自由发挥找风险」——后者产出的往往是放之四海而皆准的空洞套话，工程师看两次就会彻底忽略。

这套系统的核心设计是一条**一体双闭环的数据飞轮**，用同一个模式知识图谱把「事后复盘」与「事前风控」咬合在一起：

```
  [ 下半环：事故复盘自治编排 ]
    故障追踪 → 责任人确认 → 批次组织 → 双轨质检
                       │
                       ▼ (结构化事故事实)
  [ 中间枢纽：增量模式知识图谱 ]
    深度语义归因 · 程序化逐字证据核验 · 时间×区分度代谢
                       │
                       ▼ (高信噪比先例召回)
  [ 上半环：变更前风险召回引擎 ]
    多通道先例召回 → 异构模型分阶段研判 → Code Diff 证据核验
```

### 下半环：把非结构化复盘沉淀为高可信事实

下半环负责全自动编排从事故登记到复盘归档的长周期协作：自动跟踪待复盘事故、确认责任人与主讲人、归集评审批次，并对复盘文档执行**双轨质检**：

- **LLM 负责固定谓词判断**：仅判断「根因是否落到代码/配置层」「止损与长期预防动作是否可执行」等语义谓词，禁止模型自由打分；
- **确定性代码闭包计算结果**：由代码侧汇总所有谓词状态计算最终通过与否及质量分；针对刚建好的空骨架文档直接做规则兜底，避免浪费模型算力；
- **输入指纹驱动口径热更新**：每份质检结果绑定文档内容与质检口径版本的组合指纹，一旦团队收紧复盘标准，旧指纹自动失效触发精准复检。

### 中间枢纽：增量模式图谱的三条铁律

知识图谱拒绝让模型凭空编造泛化风险，始终坚持一条原则：**匹配先例，而非发明风险（Match precedents, never invent generic risks）**。为防止图谱越积越脏，引擎在代码层强锁三条铁律：

1. **深度语义判断不用浅层关键词走捷径**：事故的真正共性往往藏在并发条件、状态边界或配置耦合里，字面关键词截然不同；预筛绝不用廉价词频匹配把高价值深层案例提前丢弃。
2. **证据必须由程序逐字核验**：模型提炼的任何一条历史故障佐证，在入库与输出前都必须由确定性代码回到原始文档和代码片段里做逐字/规范化比对，**验不过直接丢弃**，绝不让 LLM 自审自批。
3. **用「时间」与「区分度」动态裁判，拒绝推倒重建**：模式可信度不靠人工静态评级，而是看它在后续新发生的真实事故中的命中率（时间验证），同时对什么事故都能往里装的「空篮子」宽泛规则自动降权（区分度惩罚），让知识图谱自然代谢演化。

### 上半环：变更前多通道风险召回

在需求评审和代码合入之前，上半环基于模式图谱执行多通道先例召回，并按阶段路由异构模型（低成本模型做结构化对齐，高推理模型做深层路径推演）。同时引入基于内容哈希的**断点续跑**——文档或代码增量修改时只重算受影响片段；最终输出给开发者的每一条风险，都必须通过 **Code Diff 程序化证据核验**，明确指出对应的是本次改动的哪几行代码以及历史上哪一次真实事故。

---

## 2. 六边形架构（Clean Core）与高可靠分布式底座

为了不让业务领域逻辑被外部消息通道、数据库驱动与 AI SDK 的频繁升级拖入泥潭，系统严格执行四层单向依赖的**六边形架构**：

```
adapter (HTTP / MQ / Agent Tools)
   │
   ▼
application (UseCases / Orchestration / Outbox)
   │
   ▼
domain (Pure Aggregates / Derived FSM / Domain Events)  ◀── 零框架依赖
   ▲
   │ (Port Interfaces)
infrastructure (DB / Distributed Lock / Model Gateway)
```

- **零框架依赖的领域核心**：`domain` 层禁止引入任何 Web 框架、ORM 注解或第三方 SDK，并由自动化架构测试在 CI 阶段逐行守卫；持久化对象（PO/Document）退化为纯粹的哑数据结构，所有转换收口在 `infrastructure` 适配器里。
- **无多文档事务下的三段式写序与 Transactional Outbox**：在底层存储不依赖重型多文档分布式事务的前提下，写路径通过**聚合级排序分布式锁**（按聚合 ID 字典序加锁根除死锁）保护，并严格遵守**三段式写序**：
  1. 先落不可变领域事件；
  2. 再落聚合最新状态；
  3. 最后落异步派发任务（Outbox）。
  这套写序的底线非常清晰：**宁可在极端崩溃后幂等多触发一次下游任务，也绝不允许核心领域事件丢失**。
- **高可靠异步消费防线**：Outbox 消费端同时配置 `idempotency_key` 与 `reservation_key` 双闸防重，通过 CAS 租约防止 GC 停顿后的过期 Worker 倒灌脏数据；消费按聚合分桶串行保证因果序，桶间做全局限流保护下游模型与外部接口。

### 两条血泪换来的生产止血经验

1. **自建 DNS 硬超时**：在复杂内网和容器网络抖动下，底层语言标准库默认的阻塞式 DNS 解析无视 HTTP 读超时，曾直接把整池异步 Worker 线程挂死。我们在网络出口层补齐了独立线程隔离的 DNS 硬超时熔断。
2. **单任务预算守卫**：明确一条反直觉的运维铁律——**给单次 AI 任务放宽超时与调用预算并不是为了更安全，而是在下游退化时成倍放大集群停摆的爆炸半径**。每个任务从入口就绑定硬性的 token、步数与墙钟时间预算，超限立即优雅收敛而非无限重试。

---

## 3. 衍生状态机（Derived State Machine）：让非法态不可表达

传统流程系统最顽固的 Bug 来源，是数据库里同时存着「事实字段」（例如责任人是否已确认、评审时间是否排定、质检是否通过）和「缓存状态枚举（`status`）」。一旦某个入口改了事实却漏改枚举，或者并发写入覆盖了旧状态，系统就会陷入永远卡死的幽灵状态。

在这套系统里，核心流程状态 `NEW → READY → IN_REVIEW → DONE` **刻意不落库**，完全由聚合上的客观事实字段经确定性优先级纯函数实时推导：

```java
public ReviewStatus deriveStatus() {
    if (this.archivedAt != null) {
        return ReviewStatus.DONE;
    }
    if (this.batchId != null && this.scheduledAt != null) {
        return ReviewStatus.IN_REVIEW;
    }
    if (this.ownerConfirmed && this.presenterConfirmed && this.docDraftLinked) {
        return ReviewStatus.READY;
    }
    return ReviewStatus.NEW;
}
```

这套设计带来三个极干净的工程收益：

1. **结构上消灭状态漂移**：非法状态与不一致状态在数据结构上根本无法表达；
2. **审计链退化为纯 Append-Only**：每次命令落库前后比较推导结果，发生变化即追加一条只增不改的状态迁移记录；
3. **业务终局与文档质检解耦**：质检分数与通过态作为独立维度随口径演进，绝不反向污染已归档的业务流程终局。

---

## 4. DDD 思想的 Agent 工具层：Readable 返回与三维动态权限

当 Agent 作为协作者接入这套系统时，我们没有把后端 Controller 接口直接转成几十个零散 Function Calling 工具，而是按领域驱动设计（DDD）原则构建了一层独立的 Agent 工具门面，贯彻 **「LLM proposes, code disposes」**：

### 1. 领域门面 + 五层纵深防御

工具统一收敛为 `{ op, args }` 契约并按场景渐进式披露，把参数归一化、边界校验与业务不变量全部收在确定性代码里，形成五层防御纵深：**Prompt 建议 → JSON Schema 约束 → 输入归一化校验 → 领域状态机不变量 → 权限与预算限流**。哪怕最外层的模型被诱导越权，后三层依然铁板一块。

### 2. 自解释的 Readable 返回：让规矩跟着数据走

早期我们也在常驻 System Prompt 里堆砌了上百条禁令，例如「区分未确认实例与历史旧版本」「不要在未排期时催办归档」。实践证明，Skill 或长提示词读不读、记得牢不牢取决于模型当轮的注意力；而**工具的返回值，只要模型调用了就必然被看见**。

因此，每个只读查询工具返回的不再是冷冰冰的原始 JSON，而是**自解释的 Readable 视图**——在数据正文里直接写明「本次查询覆盖了什么范围」「未确认实例、当前活跃版与历史归档版的三类区分」「当前状态下允许的下一步合法操作与明确路标」。把规矩从静态提示词里搬出来，附着在动态数据上，模型的误操作率断崖式下降。

### 3. 不可伪造身份与三维动态权限矩阵

在异步响应式与流式运行时里，依赖 `ThreadLocal` 隐式传递调用者身份极易在线程切换间串号或丢失。我们禁止业务工具从线程上下文读取身份，强制由网关/框架拦截器向每次调用显式注入不可篡改的 `CallerContext`。

同时，每个工具操作都必须在权限表里注册一条三维动态规则 `f(role, op, status)`，并按危险级别划分为四类：`READ`、`CONTEXT_FREE`、`WRITE` 与 `SYSTEM_ONLY`：

```ts
type OpTier = 'READ' | 'CONTEXT_FREE' | 'WRITE' | 'SYSTEM_ONLY'

export function authorize(caller: CallerContext, op: ToolOp, status: ReviewStatus): Decision {
  const rule = PERMISSION_MATRIX.get(op)
  // 未注册操作默认拒绝（Deny-by-Default）
  if (!rule) return Decision.deny('UNREGISTERED_OP')
  // 系统级状态推进对所有 Agent 身份彻底封闭
  if (rule.tier === 'SYSTEM_ONLY' && caller.kind === 'AGENT') {
    return Decision.deny('SYSTEM_ONLY_FOR_RUNTIME')
  }
  return rule.predicate(caller.role, status)
    ? Decision.allow()
    : Decision.deny(`FORBIDDEN_IN_${status}`)
}
```

未注册的操作一律默认拒绝，所有涉及系统级状态推进的 `SYSTEM_ONLY` 动作对 Agent 彻底封闭。能力边界不是靠提示词里的一句「请不要做」，而是由代码里的类型与权限矩阵从根上锁死。
