---
slug: durable-agentic-runtime
title: 类 Dynamic Workflow 的 Durable Runtime 设计与推演
subtitle: 跨昼夜多平台交付里，如何接住运行中途的人工干预、改值重开与外部漂移
summary: 从跨昼夜多平台交付场景出发，按因果顺序推演一套类 Dynamic Workflow 的 Durable Runtime：从全文档 CAS 转向单写者命令队列、节点刻意只借用控制器电平式的一半、运行中改值与重开的精确传播、语义确认指纹的四次踩坑，以及对话收归任务域与全栈拟真回放。
date: 2026-12-22
category: systems
tags: [Durable Runtime, Dynamic Workflow, Command Queue, Replay]
readingTime: 13 min
featured: true
externalLinks:
  - "公开实践长文：跨昼夜任务 Harness 实践 | https://mp.weixin.qq.com/s/GsVimos8OtvgzbIdm4ppow"
  - "公开实践长文：弹性算力调度 Agent 实践 | https://mp.weixin.qq.com/s/BeN6Oql2l9CWH57R5fsSFQ"
---

:::fact-strip
- 单写者队列 | 并发写入收敛为不可变 `Command` 串行计算
- 半电平式节点 | 只比引擎目标与上次自发指令，不抢值班控制权
- 语义投影指纹 | 显式投影 4 类核心字段，排除 30s 轮询噪音
- 有状态回放 | 保留真实存储序列化，仅替换外部平台替身与虚拟时钟
:::

![图 1 Dynamic Workflow Durable Runtime 全景闭环](/images/diagrams/durable-runtime-overview.zh.svg)

*图 1 Dynamic Workflow Durable Runtime 全景闭环：命令队列、纯函数原子提交、半电平节点与拟真回放。*

## 1. 问题起点：静态流水线接不住，纯 Agent Loop 兜不住

典型核心后端服务的一次版本交付往往横跨十几个小时：下午触发构建、建协作群、独占部署组、分批放量并夜间观察，次日上午全量生效并交还资源。难点不在于把二十余步连成直线，而在于运行中途外部世界随时会打破原定计划。

:::card-grid{cols=3}
::card{tag="INPUT 01" title="外部平台推进与漂移" tone="neutral"}
构建失败、放量触发风控拦截，或值班工程师绕过系统在底层控制台手工点下暂停。

::card{tag="INPUT 02" title="人工中途改主意" tone="signal"}
确认误报放行、延后全量时刻、发现代码问题中途换提交号重跑下游，或跳过被占用的灰度组。

::card{tag="INPUT 03" title="时钟到期与进程重启" tone="amber"}
预约观察窗到期、失败满 30 秒需升级提醒；同时运行时自身随时部署重启，既不能丢任务也不能重复外呼。
:::

面对跨昼夜、高并发、运行中频繁变更的任务，两种常规路线都会迅速失效：

:::compare{verdict="生产交付需要类 Dynamic Workflow 的 Durable Runtime：经得起崩溃重启，支持运行中途安全改值、重开与修订计划，并把模型移出生产写路径。"}
::left{title="静态 CI/CD 流水线" badge="启动即固化" tone="rose"}
- 拓扑与参数在发起瞬间锁死，中途改值只能整条重跑或人工切控制台收拾残局
- 无法原生支持「修改提交号后自动精准重跑受影响下游」
- 缺少「影响预览 → 语义确认」的一等人类拍板机制

::right{title="纯长对话 Agent Loop" badge="兜不住底线" tone="amber"}
- 提示词适合承载知识，但无法保证跨小时、长上下文下的硬约束
- 缺乏原子事务、权限边界与确定性重试语义
- 一旦上下文拉长发生注意力衰减，直接写生产接口极易酿成严重事故
:::

:::callout{type="incident" title="原型事故：长上下文衰减直接越过灰度门禁"}
早期原型曾将近二十万字运维规程与平台写接口直接开放给长对话 Agent。演示很快跑通，但真实演练中模型在上下文拉长后漏传了灰度比例参数，直接越过分批门禁将变更推向全量。这一事故直接划定了边界：**模型只读事实、诊断异常与起草提案，生产写路径必须由强类型运行时接管。**
:::

---

## 2. 并发模型：从全文档乐观锁撞废人工确认，到单写者命令队列

长程运行时首先要回答一个并发问题：**后台探针、定时时钟、外部回调与人同一时刻都在改同一个任务，谁先谁后？**

:::compare{verdict="把文档拆小成每步一个版本号治不了根：人工确认涉及多步联动校验，耗时数秒的操作去和每秒写入的后台抢版本，冲突结构本身并未改变。"}
::left{title="无队列全文档乐观锁（K8s 控制器路线）" badge="高频冲突" tone="rose"}
- 任务存为带版本号的大文档，任何修改方读出 → 计算 → 带版本号 CAS 写回
- 对廉价的后台控制器重试无所谓，但人工确认需在内存重算影响耗时数秒
- 多服务并行发布时版本号每秒递增，人工确认屡次因版本过期被拒

::right{title="单写者命令队列（Temporal / Zeebe 路线）" badge="推荐架构" tone="emerald"}
- 按钮点击、平台回调与定时唤醒统一抽象为不可变 `Command` 排入任务专属队列
- 引擎按序单条纯内存计算，耗时仅毫秒级，慢速外部调用全部外包给执行器
- 人点确认只是往队尾追加一条命令，不再与后台心跳争抢版本号
:::

:::callout{type="incident" title="真实并发撞车：半小时 9 次确认 7 次作废"}
早期全文档 CAS 架构下，一次并行发布十几个服务的任务中，后台探针每隔几秒写回进度并递增版本号。负责人在半小时内点击 9 次确认卡，其中 7 次在几秒影响重算尚未完成时版本号已被刷旧，重试三次仍冲突作废。
:::

### 2.1 纯函数 `handle(current, cmd)` 与多动作原子性

引擎处理每条命令的核心逻辑是一段零数据库 IO、零网络调用的纯函数。早先一次事故中，「换制品并重开某步」被拆成两条命令先后执行，第一条改完状态后第二条校验失效，卡片直接吐出「部分执行」。新设计以一条铁律收口：**一条复合命令要么在内存副本上全部通过并一次性提交，要么全不发生。**

:::steps{variant="process"}
::step{title="复制内存副本" badge="隔离原态" tone="neutral"}
不直接修改持久态快照，所有变更先施加于 `structuredClone(current)` 副本。

::step{title="逐动作校验与应用" badge="全成或全弃" tone="signal"}
按序检查权限与前置条件，任一动作不通过即整份丢弃副本并返回拒绝原因。

::step{title="确定性推进图 settle" badge="零外部 IO" tone="neutral"}
沿依赖图推进所有已就绪步骤，需要调用外部平台的操作只登记为待执行作业。

::step{title="当场评估规则钩子" badge="状态对齐" tone="neutral"}
基于最新副本计算失败提醒、卡面更新与异常拦截钩子，避免独立事件消费者漏读或乱序。

::step{title="产出结构化差分" badge="单次原子落库" tone="emerald"}
对比原态与副本，一次性输出状态改动、追加事件、新开/作废作业与命令答复。
:::

:::details{title="展开查看核心代码：handle(current, cmd) 纯函数与写路径对比" kind="code" open=false}
:::code-group
```ts title="核心纯函数：handle(current, cmd)"
export function handle(current: TaskState, cmd: Command): HandleOutcome {
  const draft = structuredClone(current)

  for (const action of cmd.actions) {
    const check = validate(draft, action, cmd.issuer)
    if (!check.passed) {
      return HandleOutcome.rejected(check.reason)
    }
    applyAction(draft, action)
  }

  settle(draft)
  evaluateHooks(current, draft)
  return HandleOutcome.fromDiff(current, draft)
}
```

```ts title="反模式：全文档 CAS 抢锁"
const doc = await db.findOne(taskId)
const next = recompute(doc, userAction) // 耗时数秒，版本号已被后台刷旧
await db.replaceOne({ _id: taskId, version: doc.version }, next) // 高频冲突作废
```
:::
:::

### 2.2 无多文档事务下的多机互斥与原子落库

单条命令的产物跨越状态、事件和作业三张表。在不引入重型数据库多文档事务的前提下，通过两项机制守住多实例互斥与防丢作业：

:::columns{cols=2 ratio="50/50"}
::col{title="带任期的处理权（Fencing Token）"}
每个任务维护 `{ taskId, holder, term, until }`，接管时先递增 `term` 并以数据库时钟判过期。状态写回同时校验 `term` 与文档版本号：即便旧实例发生长 GC 停顿后苏醒，携带旧 `term` 的写入也会被直接拒绝，纯计算结果丢弃无副作用。

::col{title="状态内嵌 Outbox 单文档提交"}
状态改动连同本批事件、新作业与命令答复先一次性写入状态文档的 `outbox` 字段（单文档原子写）。随后转发程序按事件序号与作业唯一名幂等搬运到各自表再清理；崩溃重启后，新主先排空未搬完的 `outbox` 再处理新命令。
:::

命令消费不使用易漏消息的单调自增游标（多来源并发写入时，小编号命令可能晚落库被跳过），而是每条命令自带处理标记，并在状态文档缓存近期已处理命令 ID 防崩溃重放。

---

## 3. 节点内部：为什么刻意只借用控制器电平式的一半

外层队列管住了内部并发，但外部执行平台并非真空环境——值班工程师随时会直接登录发布控制台手工点击「暂停」或调整流量。按过程式脚本记住「刚跑到第 3 行」的节点，一旦平台被人动过立刻与现实脱节。

因此，节点内部建模为无副作用纯函数 `decide(input) -> decision`：每次被唤醒从头重算，直接声明此刻需要的**全部作业集合**，由引擎做集合差值开新或作废，节点自身无需手工记账。

:::compare{verdict="生产交付中抢夺值班工程师的控制权，比短暂偏离声明式期望危险得多。"}
::left{title="完整 Kubernetes 控制器" badge="强行拉回" tone="rose"}
- 拿「期望态」直接对比「外部平台现状」
- 值班人员在底层控制台手工暂停后，控制器下一拍立刻发恢复指令将其顶掉
- 适用于无人工直接介入的副本数调谐，不适用于高风险发布

::right{title="半电平式交付节点" badge="刻意克制" tone="emerald"}
- 每次从头重算（借用前半），但下发指令只对比「引擎目标」与「上次自发指令」
- 目标不变绝不重发指令；平台被手工暂停时只照实上报等待人工决策
- 仅当引擎侧目标真实切换（如解除暂停切回 `RUN`）才发新指令
:::

:::details{title="展开查看节点指令决策逻辑（Java）" kind="code" open=false}
```java
String want;
if (in.target() == Target.PAUSE) {
    want = (last == null) ? null : "pause";
} else if (last == null) {
    want = "start";
} else if (last.is("pause")) {
    want = "resume";
} else {
    want = last.name();
}

if (want != null && (last == null || !last.is(want))) {
    if (last != null && last.inFlight()) {
        return running().jobs(watch(orderId)); // 上一条指令在途，等其回包再发
    }
    if (last != null && last.isUnknown()) {
        return waiting(ask("earlier-call", last)).jobs(watch(orderId)); // 未知态转人工
    }
    return running().jobs(watch(orderId), call(want, orderId));
}
if (in.target() == Target.RUN && observed.isPaused()) {
    return running().progress(waitingFor("platform-paused")).jobs(watch(orderId));
}
```
:::

:::card-grid{cols=2}
::card{tag="INVARIANT 01" title="Target 是持续状态而非一次性信号" tone="neutral"}
人工暂停与事故规则暂停以独立记录叠加，全部解除才恢复 `RUN`。即便步骤尚未启动或前序调用在途，持续状态可确保欠下的暂停永不丢失。

::card{tag="INVARIANT 02" title="同一资源写指令严格串行" tone="amber"}
若「开始放量」尚未回包就收到暂停，节点先等待在途调用返回再补发暂停，防止相反指令乱序到达平台。

::card{tag="INVARIANT 03" title="STOP 是受控收尾过程" tone="signal"}
发出取消请求不等于已停稳，节点须持续观测直至平台确认终态才返回 `stopped`，此前新一轮与收尾步骤均不得启动。

::card{tag="INVARIANT 04" title="外部资源谁建归谁停" tone="emerald"}
共享发布资源归创建它的上游步骤管理；下游仅负责放量的步骤停止时，绝不擅自取消上游创建的共享资源。
:::

---

## 4. Dynamic Workflow 如何接住中途变化而不失控

### 4.1 划清节点、流程与任务的边界，引入组合节点

区分三者的判据只有一句：**换一个完全不同的业务场景来用，它本身要不要改？**

:::card-grid{cols=3}
::card{tag="NODE" title="节点（含组合节点）" tone="emerald"}
封装纯确定性平台能力，不含任何业务规则，跨业务零修改复用。「撤销发布」「限时占用并还原资源」这类跨多步能力收敛为组合节点，发起时展开为独立可重试子步骤并自带 `finally`，对外仅暴露统一阶段与声明输出。

::card{tag="WORKFLOW" title="流程模板" tone="signal"}
装载特定业务做法的声明文件（分批顺序、检测策略、审批卡点）。流程不引用其他流程，且统一采用无环拓扑，维护清晰的单向因果结构。

::card{tag="TASK" title="运行任务与 planVersion" tone="neutral"}
发起时将模板编译展开为属于任务自身的独立计划并标记 `planVersion`。后续模板升级不影响在跑任务；中途加减步骤生成新版计划递增 `planVersion`，参数值留在状态中按需求值。
:::

:::callout{type="warning" title="显式拒绝流程级 WHILE 循环"}
动态循环会迫使全系统的步骤身份多背一格「第几圈」，让界面渲染、重开传播、作业归属与审计处处打补丁。确需按分片迭代的逻辑一律封装进单个节点内部，流程层严格保持有向无环图（DAG）。
:::

### 4.2 数据依赖、跳过语义与一等对象 Question

步骤间严格区分「读上游输出（自动建立数据依赖）」与「仅声明 `after`（纯先后排序）」，且定死**每步结果只在成功时交出一次，中间状态对下游不可见**。

跳过上游步骤会制造致命歧义：上游被跳过没有输出（`null`），与「本次变更本就不需新构建」在数据上完全一致——生产中曾因此发生跳过「等待构建」后下游将空值误判为「保留旧版」、静默把老版本重发全集群的事故。解法是在每个读取点区分两种语义，并将安全侧设为默认：

:::tabs
::tab{label="默认必填读：$build.artifact"}
默认行为，表示「必须有值」。上游若被跳过导致无输出，轮到下游时引擎直接拦截并自动开出一个 **Question** 停下来问人，提供「重开上游 / 连同本步跳过 / 取消任务」选项，绝不静默读空放行。

::tab{label="显式可选读：$hold?"}
仅当流程作者明确处理「无值也合法」的分支（例如跳过被占用的灰度组，或跳过慢速语料生成改用最近一份成功快照）时显式加问号。流程发布前校验器会自动列出全部 `?` 读取点供审核。
:::

:::callout{type="thesis" title="Question 是一等领域对象"}
步骤失败、风控拦截、缺必填上游结果与 Agent 改单提案，全部统一建模为唯一的 `Question` 记录，写明停下原因、合法选项与有权回答者。群卡片、网页端与 Agent 查询读的是同一条记录——任意入口答复完毕，问题关闭，所有挂着它的卡片按钮在同一拍计算里同步置为已处理。
:::

### 4.3 运行中改值与重开：类增量构建的精确传播

任务中途换提交号或重开上游步骤时，靠人手动勾选下游必然漏选，而由引擎一股脑把下游全掀掉又会误杀无辜放量或引发下游抢跑。运行时借鉴 Bazel 增量构建思路，并补齐了面向副作用的两道护栏：

:::stepper{title="运行中重开上游：防提前释放资源与精确传播演练"}
::frame{label="1. 重开上游" state="Build: REOPEN[signal] | Verify: PROVISIONAL[amber] | ReleaseCluster: BLOCKED[rose]"}
负责人重开上游步骤或修改业务参数。引擎开启上游新轮次，同时把所有读取过该上游的下游旧结果标记为**暂不算数（provisional）**——下游暂不动，但排在后面的「释放部署组」被彻底拦截，杜绝旧检测成功触发提前释放刚占好的集群。

::frame{label="2. 比对 reads" state="Build: DONE(v2.4)[emerald] | reads 比对: DIFF[signal] | Verify: RERUN[signal]"}
每步启动时在名下记录当初读过的 `reads`（含平台资源唯一 ID）。上游交出新结果后逐项比对：值未变则原地打住；值变化则自动重跑该下游。纯 `after` 依赖、手动跳过的步骤以及标为 `@Live` 的控制参数（如推迟全量时刻）不触发误重开。

::frame{label="3. 轮次归属收敛" state="Verify: PASS[emerald] | LateJob(attempt=1): ARCHIVED[neutral] | ReleaseCluster: READY[emerald]"}
新轮次验证通过后，阻塞解除并继续推进。旧轮次晚归的外部回调凭借作业上的 `owner = (taskId, stepId, attempt)` 精确分流，对不上当前 `attempt` 的结果仅归档不唤醒。
:::

### 4.4 副本试算预览与语义确认指纹

高影响操作（重开、跳过、改值、改计划、取消）先用同一个 `handle(current, cmd)` 函数在副本空跑出影响预览，落库前再重算比对**语义确认指纹**。该指纹在生产中连续踩过四次坑后才收敛出正确边界：

:::steps{variant="timeline"}
::step{title="第 1 坑：整对象哈希" badge="30s 一漂" tone="rose"}
将目标步骤完整状态塞进哈希，后台每 30 秒刷新 `lastCheckedAt` 导致跳过卡连点 4 次全过期。

::step{title="第 2 坑：全字段前后差分哈希" badge="取消死循环" tone="rose"}
取消任务会清空等待节点的轮询时间戳，引发「状态变了 → 重出一张一模一样的新卡」死循环。

::step{title="第 3 坑：展示文案哈希" badge="改字全废" tone="amber"}
只对卡面中文句子做哈希，优化一处措辞错别字导致在途确认卡集体失效。

::step{title="最终收敛：显式逐字段语义投影 + 主动失效" badge="稳定方案" tone="emerald"}
只哈希人确认时看见且决定结果的 4 项结构化数据，并由引擎在每次状态变化后毫秒级重算在途提案，一旦漂移立即主动把群卡按钮换为失效提示。
:::

:::checklist{title="语义确认指纹取材边界"}
- [pass] 动作类型、目标步骤 ID 与精确轮次 `attempt` | 决定作用对象是否仍是同一轮
- [pass] 关键业务值与将被停掉的平台资源 ID | 无序集合先规范化排序防顺序抖动
- [fail] 后台轮询时间戳、心跳与进度百分比 | 排除每 30 秒自动漂移的观察噪音
- [fail] 「可能受影响」试探清单与卡面展示文案 | 仅作预览参考，不参与强一致性拦截
:::

---

## 5. 外部慢动作、任务域对话记录与全栈拟真回放

### 5.1 写前入队校验与 Fail-Safe 未知态解析

为消除「执行器刚领走恢复作业，同一毫秒人点了暂停」的两进程竞态，凡是会修改外部平台的作业（`changesPlatform = true`），外呼前必须先往任务命令队列投一条轻量校验命令，把「暂停」与「发出写请求」拉进同一条全序序列。只读查询跳过此关。

```mermaid
flowchart LR
    W["执行器领走写作业"] --> Q["入队校验：仍有效？"]
    Q -->|"暂停在前"| V["直接作废不外呼"]
    Q -->|"发令在前"| C["标为在途并外呼平台"]
    C --> R{"解析平台返回"}
    R -->|"实证已确认"| OK["回写成功命令"]
    R -->|"超时 / 未知状态词"| U["折算为 UNKNOWN 继续核查或开 Question"]
```

*图 2 写前入队校验与 Fail-Safe 未知态解析路径。*

跨外部平台不神话端到端 `exactly-once`：支持幂等键的透传作业唯一名，不支持的先查再做；所有外部状态解析严格执行 **Fail-Safe 纪律**——只对源码或实测验证过的状态词做分支，任何陌生词或无回包一律折算为可见的 `UNKNOWN`，绝不在默认分支静默当作成功放行。

### 5.2 把对话记录从框架会话收归任务域

早期将群聊问答、失败自动诊断与定时播报全塞进第三方框架的单条滚动会话，引发了三类冲突：后台分析顶乱人工提问、人工发言把诊断挤进重试队列直至任务取消后才吐出过期分析、强拆多会话又让问答看不见定时播报里的发版版本。

:::compare{verdict="根因在于框架的 Session 把「历史记录」与「单线程执行单元」绑死了；重构只需把记录与运行拆开。"}
::left{title="框架单会话耦合" badge="互相阻塞" tone="rose"}
- 对话历史与执行锁绑定在同一会话对象上
- 后台分析与人工提问串行抢锁，频繁返回「正忙」
- 拆成多份会话又切断上下文可见性

::right{title="任务域记录 + 独立运行" badge="并发可见" tone="emerald"}
- 自有数据库按群/任务维护只追加公开对话记录
- 问答、诊断、定时指令各自为独立 `Run` 并发执行，仅人可打断自己的问答
- 权限隔离不透传私有工具原始返回；自动诊断不授改单工具防卡片打架
:::

### 5.3 全栈拟真回放与跨版本演进

:::columns{cols=2 ratio="50/50"}
::col{title="全栈有状态拟真回放台架"}
保留真实命令队列、真实存储序列化（曾因嵌套整数存库读出变字符串导致线上卡死而内存单测全绿）、真实节点与工具接口，仅将外部平台替换为**有状态平台替身**并注入**可控虚拟时钟**，几分钟即可快进重放数十小时跨夜演练。

::col{title="跨夜任务的无痛代码升级"}
任务计划不再拷贝冻结的节点输出定义，节点说明书随线上代码走。部署前由程序自动把所有未结束任务的计划对着新说明书逐项核验：只要未删改老计划传入的参数与读取的字段，新代码即可安全接管跨夜老任务，并配跨版本回归用例验证。
:::

---

## 6. 三个有意的拒绝

夜间值守的可靠性，同样取决于系统明确拒绝实现哪些高危后门：

:::card-grid{cols=3}
::card{tag="REFUSAL 01" title="不因单步失败判死整张任务" tone="neutral"}
终局仅包含 :badge[Succeeded]{tone="emerald"}、:badge[Cancelled]{tone="amber"} 与 :badge[Rolled Back]{tone="neutral"}。单步失败只开问题原地保留现场，不销毁上下文。

::card{tag="REFUSAL 02" title="不提供绕过依赖的强行执行" tone="rose"}
绕过前置门禁会立刻摧毁依赖图与审计因果链。合法变更一律走显式预览的改值、跳过或改计划留痕。

::card{tag="REFUSAL 03" title="不把模型放进生产写路径" tone="signal"}
Agent 与人共用同一套事实视图与命令原语，模型只负责诊断与提案，写操作永远由确定性引擎核验指纹后原子提交。
:::

---

## 延伸阅读

- [公开实践长文：跨昼夜任务 Harness 实践](https://mp.weixin.qq.com/s/GsVimos8OtvgzbIdm4ppow)
- [公开实践长文：弹性算力调度 Agent 实践](https://mp.weixin.qq.com/s/BeN6Oql2l9CWH57R5fsSFQ)
