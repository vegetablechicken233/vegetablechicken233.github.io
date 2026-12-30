---
slug: state-machine-agent-harness
title: 基于状态机的 Agent Harness 工程实现
subtitle: 面向跨天、多参与方、重副作用协作服务的六边形核心、衍生状态机与安全工具边界
summary: 围绕跨天、多角色、重外部副作用的工程协作服务，拆解为何不能仅靠「Agent + Skill」拼装，以及如何用 Clean Core 六边形架构、衍生状态机、无多文档事务的可靠写路径和确定性 Agent 工具层守住生产稳定性。
date: 2026-12-08
category: systems
tags: [Agent Harness, Derived FSM, Clean Architecture, Outbox]
readingTime: 10 min
featured: false
---

:::fact-strip
- 90%+ | 真实业务推进发生在无人对话的后台调度与回调
- 0 落库枚举 | 核心四态完全由客观事实实时推导，消灭状态漂移
- 8s DNS Guard | 独立弹性池域名解析硬超时，每域名上限 4 个在途请求
- 8m < 10m | Outbox 单轮执行上限严格短于租约，杜绝过期重复捞起
:::

## 1. 为什么跨天协作服务不能只靠「Agent + Skill」

带 Skill 机制的通用 Agent 擅长处理「人在对话框里主动提问」的同步交互，但一套跨天、多参与方的工程协作服务（例如定时拉取上游记录、向责任人发确认卡、按周期归集批次、协调建群建会、跟踪期限并完成文档质量核验），九成以上的真实推进发生在根本没有人在对话的后台。

:::compare{verdict="正确形态不是二选一：外层由确定性后端服务承载状态机、调度、并发与可靠投递，服务内部的自然语言问答子模块按需复用 Skill。"}
::left{title="Skill 与对话框架" badge="人在场同步交互" tone="amber"}
- **触发**：用户在线输入，同步请求响应
- **寿命**：受限于单次会话上下文窗口
- **并发与副作用**：单会话为主，工具调用尽力而为、无事务边界
- **发布风险**：改一行提示词即无保护全量生效，难以单测与灰度

::right{title="跨天工程协作服务" badge="无人值守后台" tone="emerald"}
- **触发**：定时调度、Webhook 回调、延迟唤醒混合驱动
- **寿命**：跨天跨周持久化，须扛住多实例部署与进程重启
- **并发与副作用**：多用户独立 OAuth、分布式互斥、至少一次幂等投递
- **决策归属**：模型只提建议或判局部语义，最终状态流转与权限由代码裁决
:::

即便将推理温度设为零，受限于批处理浮点累加顺序与路由波动，大模型仍非严格确定性。将超时催办、去重窗口、批次推进和权限裁决交给提示词，不仅成本失控，也丧失了确定性回归能力。

---

## 2. Clean Core 四层六边形架构与 CI 依赖守卫

协作服务的外部边缘变化极快：卡片协议、上游追踪接口、数据库映射乃至底层 Agent 运行框架都可能在半年内整套迁移。为防止外围升级拖垮状态机，该服务采用严格的四层单向依赖六边形结构：

:::layers{direction="down" scale="依赖方向：外层向内依赖，domain 零框架侵入"}
::layer{level="L1" title="adapter（入站适配层）" tone="neutral"}
承接定时调度入口、即时通讯卡片回调、Agent 工具门面与 HTTP 接口，只做协议解析与用例委派，不承载业务规则。

::layer{level="L2" title="application（用例与编排层）" tone="signal"}
封装业务用例、唯一写入口 `AggregateUnitOfWork`、异步 Outbox 任务提交与终态回调编排。

::layer{level="L3" title="domain（纯领域核心）" tone="emerald" highlight=true}
存放纯聚合模型、衍生状态机、领域策略与领域事件定义。完全零框架依赖，所有外部能力通过端口接口倒置声明。

::layer{level="L4" title="infrastructure（基础设施适配层）" tone="amber"}
实现端口接口：持久化映射器、分布式锁、外部平台网关与模型客户端，统一吸收底层框架升级波动。
:::

架构边界仅靠约定必然在赶工中腐化，因此在 CI 中通过自动化架构测试守住三条硬线：

:::checklist{title="Clean Core 自动化架构测试门禁"}
- [pass] `domain` 层零框架依赖 | 静态扫描剥离注释后逐行校验导入，禁入 Web、ORM、序列化库及上层包
- [pass] 持久化文档退化为哑数据结构 | 仅存字段，禁止声明状态计算方法，字段映射统一收口在 `infrastructure`
- [fail] 实名封禁模糊旧包名 | 禁止 `service` / `model` / `controller` / `infra`，强制新代码明确分层归属
:::

当底层 Agent 运行框架后来整套替换时，`domain` 与 `application` 两层几乎零改动，全部迁移成本被锁死在最外两层。

---

## 3. 衍生状态机：从结构上消灭状态漂移

传统流程系统常见的幽灵故障，源于数据库同时保存「客观事实字段」与「缓存状态枚举（`status`）」——任一回调漏改枚举或并发覆写，都会产生「事实已完成、状态仍卡在准备中」的撕裂记录。

该服务将核心四态 `NEW → READY → IN_REVIEW → DONE` **刻意不落库**。持久化层只保存客观事实，每次加载或变更聚合时，由无副作用纯函数按短路优先级实时推导当前阶段：

```mermaid
stateDiagram-v2
    [*] --> NEW
    NEW --> READY: "责任人 + 初评结论均已填写"
    READY --> IN_REVIEW: "已分配主讲人"
    IN_REVIEW --> DONE: "会议结束或人工归档"
    READY --> NEW: "上游清空责任人(自动回退)"
    IN_REVIEW --> NEW: "上游清空前提字段(强制重走准备)"
```

*图 1 衍生状态机流转与自动回退路径：状态不落库，完全由事实字段实时推导。*

:::card-grid{cols=2}
::card{tag="DESIGN 01" title="非法态在结构上不可表达" tone="emerald"}
任意合法事实组合均经短路优先级收敛到唯一阶段，缓存枚举与事实脱节的故障被结构性消灭。

::card{tag="DESIGN 02" title="业务动作隐式表达确认" tone="signal"}
不单独存储易失步的 `ownerConfirmed` 布尔位，而是直接由「责任人已填写初评结论」推导确认态。

::card{tag="DESIGN 03" title="严格细化与自动回退" tone="amber"}
`IN_REVIEW` 是 `READY` 的严格子集；上游清空责任人时，即便残留旧主讲人也会自动退回 `NEW` 强制重走准备。

::card{tag="DESIGN 04" title="主终局与质检维度解耦" tone="neutral"}
争议记录与文档质检得分独立计算，会议结束即推进至 `DONE`，后续收紧质检标准不会反向污染已归档终局。
:::

基于衍生模型，状态迁移审计表退化为纯追加记录：命令提交前后各算一次推导结果，阶段变化即追加不可变日志。批次状态机（`COLLECTING → PREPARING → ORGANIZING → REVIEWING → DONE`）同样清除了易卡死的 `RESCHEDULING` 中间态，将改期直接建模为带异步副作用的命令。

:::details{title="展开查看核心衍生函数 resolvePhase（Java）" kind="code" open=false}
```java
public enum FlowStatus { NEW, READY, IN_REVIEW, DONE }

public FlowStatus resolvePhase(CaseFacts facts) {
    if (facts.isDone()) {
        return FlowStatus.DONE;
    }
    boolean ready = hasText(facts.owner()) && hasText(facts.preGrading());
    if (ready && hasText(facts.presenter())) {
        return FlowStatus.IN_REVIEW;
    }
    if (ready) {
        return FlowStatus.READY;
    }
    return FlowStatus.NEW;
}
```
:::

---

## 4. 无多文档事务下的可靠写路径与生产止血

### 4.1 排序锁、三段式写序与 Outbox 四道防线

所有领域写入收口至唯一入口 `AggregateUnitOfWork.execute`。在不依赖重型数据库多文档事务的前提下，通过严格写序将「不可恢复的数据丢失」置换为「可被幂等消化的重复投递」：

:::steps{variant="process"}
::step{title="按锁键字典序加分布式锁" badge="消除死锁" tone="neutral"}
涉及多聚合写操作前先对锁键做字典序排序，彻底避免交叉持锁死锁；默认 30s TTL，看门狗每 10s 自动续约。

::step{title="锁内执行三段式写序" badge="先事件 → 再快照 → 后 Outbox" tone="signal"}
先落不可变领域事件，再落聚合快照，最后落异步任务。若崩在事件之后、聚合之前，最坏仅多触发一次幂等消费；反序则会导致事件永久丢失。

::step{title="快照差分自动生成事件" badge="共享因果链" tone="neutral"}
提交前由差异引擎自动对比前后快照产出事件，附带单调序号与 `causationId` 串联完整因果轨迹。

::step{title="首跑放锁外、后台退避兜底" badge="缩短锁持有" tone="emerald"}
释放分布式锁后再尝试首次异步消费，避免慢网络拖长锁持有时间；失败仅增少许延迟，由后台扫描按退避重试。
:::

所有建群、建会、发卡、生成文档、调模型评估等外部动作均封装为强类型 `SideEffectTask` 入库 Outbox，消费层设置四道防线：

:::tabs
::tab{label="双闸防重索引"}
数据库层同时建立业务等价稀疏唯一索引 `idempotency_key`（防重试建出两场会议）与部分唯一索引 `reservation_key`（保证同一目标任意时刻最多一个活跃任务）。

::tab{label="CAS 租约防倒灌"}
领任务时原子写下持有者标识与 10 分钟租约；回写终态须同时匹配 `status = RUNNING`、持有者与原租约时刻，彻底阻断长 GC 停顿后的过期 Worker 覆盖新进度。

::tab{label="分桶串行与错峰超时"}
按 `(aggregateType, aggregateId)` 分桶并桶内按序串行（天然守住「先建群再拉人」），桶间以信号量对齐外部平台 QPS。单轮等待上限设为 **8 分钟**，严格短于 **10 分钟**租约，防止未完任务被误判过期重复捞起。

::tab{label="只补空值与客户端无内联重试"}
完成钩子回写群号、会议号与文档链接时仅填当前为空的字段防晚归倒灌；外部会话被真人占用的 `SESSION_BUSY` 走独立 2 小时墙钟等待不耗重试预算。HTTP 客户端单次请求不做内联重试，写接口强制校验显式成功回执。
:::

### 4.2 两条线上停摆换来的止血经验

:::columns{cols=2 ratio="50/50"}
::col
:::callout{type="incident" title="自建 8s DNS 硬超时（TimeoutDns）"}
容器网络抖动时，标准库阻塞式域名解析（`InetAddress.getAllByName`）此时连 Socket 尚未建立，既无视 HTTP `callTimeout` 也不响应中断，极易挂死整池后台线程。解法是在出口层用带上限弹性池封装 8 秒硬超时，并限制每域名最多 4 个在途解析请求，隔离单域名故障。
:::

::col
:::callout{type="warning" title="反直觉预算纪律：放宽超时反而放大停摆半径"}
后台任务须套单飞预算守卫（超时先 dump 全量线程栈再中断；注意不可用 `Future.isDone()` 当退出判据，因 `cancel()` 后即刻返回 `true`）。曾出于保险将 Outbox 重试预算从 15 分钟调至 45 分钟，下游退化时反而成倍放大集群停摆窗口——预算只应紧贴真实正常耗时上界。
:::
:::

---

## 5. 面向 Agent 的确定性工具边界与双轨质量评估

模型仅在「群聊协作 Agent」与「离线文档质量评估」两处受控接入，两处共守一条边界：**模型负责理解与提案，确定性代码负责校验、权限与裁决。**

![图 2 确定性 Agent 工具边界、五层纵深防御与双轨评估](/images/diagrams/state-machine-tool-defense.zh.svg)

*图 2 确定性 Agent 工具边界：不可伪造身份、三维动态权限、自解释 Readable 返回与双轨谓词评估。*

### 5.1 不可伪造身份、三维权限矩阵与自解释返回

响应式流式运行期线程随时切换，`ThreadLocal` 极易丢失或串号。工具层严禁读取线程局部变量，改为由外层策略将网关鉴权后的调用者信息显式注入只读 `ToolContext` 并解析为不可变 `CallerIdentity`，断绝模型伪造身份的可能。

工具面收敛为统一 `{ op, args }` 入口并按需随 Skill 懒加载字段说明，入口完成参数归一化，再经五层防御纵深拦截越界写操作：

:::layers{direction="down" scale="五层纵深防御：软引导 → 硬裁决"}
::layer{level="L1" title="提示词与按需 Skill 引导" tone="neutral"}
承载操作说明与语义意图，不作为安全底线。

::layer{level="L2" title="JSON Schema 强约束" tone="neutral"}
在协议层直接拒收非法结构与越界枚举值。

::layer{level="L3" title="参数归一化与引用校验" tone="amber"}
统一处理驼峰转下划线、单复数兼容与标量类型归一化。

::layer{level="L4" title="领域状态机不变量检查" tone="signal"}
结合实时推导的 `FlowStatus` 拦截不合时宜的业务动作。

::layer{level="L5" title="三维动态权限矩阵 f(role, op, status)" tone="emerald" highlight=true}
按四类权限级别硬裁决，未注册操作默认拒绝，配预算与速率限制。
:::

| 权限级别 | Agent 裁决 | 行为约束 |
| --- | --- | --- |
| `READ` | :badge[ALLOW]{tone="emerald"} | 返回自解释 **Readable 视图**：直接附带查询范围、草稿与归档区分及当前合法下一步，让规矩跟着数据走而非依赖长提示词 |
| `CONTEXT_FREE` | :badge[ALLOW]{tone="emerald"} | 无副作用只读查询与辅助计算 |
| `WRITE` | :badge[GATED]{tone="amber"} | 须同时满足调用者角色与当前 `FlowStatus` 动态谓词 |
| `SYSTEM_ONLY` | :badge[DENY]{tone="rose"} | 系统级生命周期推进对 Agent 彻底封闭 |

:::details{title="展开查看三维动态权限裁决代码（TypeScript）" kind="code" open=false}
```ts
type OpTier = 'READ' | 'CONTEXT_FREE' | 'WRITE' | 'SYSTEM_ONLY'

export function authorize(
  caller: CallerIdentity,
  op: ToolOp,
  currentPhase: FlowStatus
): AuthDecision {
  const rule = PERMISSION_REGISTRY.get(op)
  if (!rule) {
    return AuthDecision.deny('UNREGISTERED_OP')
  }
  if (rule.tier === 'SYSTEM_ONLY' && caller.isAgent()) {
    return AuthDecision.deny('SYSTEM_ONLY_FORBIDDEN_FOR_AGENT')
  }
  return rule.allows(caller.role, currentPhase)
    ? AuthDecision.allow()
    : AuthDecision.deny(`OP_FORBIDDEN_IN_${currentPhase}`)
}
```
:::

### 5.2 双轨 LLM 谓词与确定性代码闭包

让模型直接对复盘文档「按百分制打分并判是否通过」极易漂移且互相耦合。该方案将文档评估拆成独立于对话循环的三路并发流水线，并以四层确定性机制锁住口径：

:::card-grid{cols=2}
::card{tag="TRACK SPLIT" title="通过轨与评分轨分离" tone="signal"}
第一轨只按最低通过门槛判通过谓词并锁定，禁止引用评分细则；第二轨再判细粒度百分制谓词，「达到门槛但得分偏低」成为合法明确的结果。

::card{tag="CODE CLOSURE" title="模型判谓词，代码算闭包与总分" tone="emerald"}
模型仅逐条回答三十余个固定语义谓词及原文依据；高档事实覆盖低档的蕴含闭包、最终通过裁决与九维分值累加全部留在纯领域代码里。

::card{tag="GUARDRAIL" title="空骨架截断与注入防线" tone="amber"}
正则检测器先拦截满是模板占位提示词的空稿，核心章节全空直接判需改进不调模型；提示词明确将文档标为不可信数据，忽略正文夹带的改规则指令。

::card{tag="HOT RELOAD" title="组合输入指纹驱动热更重评" tone="neutral"}
对文档正文、身份、配置中心提示词正文与生效模型配置（不含密钥）计算 SHA-256 指纹：口径不变直接复用缓存，配置热更后旧指纹自动失效触发精准重评。
:::

:::quote{label="工程结论" cite="State-Machine Agent Harness"}
当一个 Agent 服务需要跨天运行、协调多人并产生不可逆外部副作用，它的主干就必须是经得起并发、崩溃与审计考验的分布式状态机服务。把边界锁进架构测试、衍生状态、写序、Outbox 与权限矩阵后，模型能力才能在不放大故障半径的前提下稳定释放。
:::
