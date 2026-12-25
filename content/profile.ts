export type Locale = 'zh' | 'en'

export interface BilingualText {
  zh: string
  en: string
}

export interface HeroComparisonStep {
  id: string
  step: string
  label: BilingualText
  detail: BilingualText
  status: 'risk' | 'verified'
}

export interface HeroComparisonMode {
  id: 'adhoc' | 'harness'
  label: BilingualText
  badge: BilingualText
  summary: BilingualText
  steps: HeroComparisonStep[]
  metrics: {
    label: BilingualText
    value: BilingualText
    tone: 'risk' | 'verified'
  }[]
}

export interface MethodologyNode {
  id: string
  step: string
  icon: 'compass' | 'layers' | 'shield' | 'repeat'
  label: BilingualText
  shortLabel: BilingualText
  tagline: BilingualText
  description: BilingualText
  antiPattern: BilingualText
  practice: BilingualText
  artifacts: {
    zh: string[]
    en: string[]
  }
  signal: BilingualText
}

export interface ProofMetric {
  id: string
  value: number
  decimalPlaces?: number
  prefix?: string
  suffix?: string
  unit?: BilingualText
  label: BilingualText
  caption: BilingualText
}

export interface CapabilityDimension {
  id: string
  icon: 'cpu' | 'network' | 'shield-check' | 'sparkles'
  title: BilingualText
  subtitle: BilingualText
  summary: BilingualText
  highlights: {
    zh: string[]
    en: string[]
  }
  /** 关联的方法论文章 slug（来自 content/methodology/*.md），点击直接打开阅读弹窗 */
  relatedArticleSlugs: string[]
  /** 关联的项目 slug（来自 content/projects/*.md），点击直接打开项目抽屉 */
  relatedProjectSlugs: string[]
  /** 该维度对应的核心技术栈 */
  stack: string[]
}

export const SITE_PROFILE = {
  // === 基本公开身份 ===
  name: 'Xiyu Liu',
  handle: 'xerxesliu',
  githubUsername: 'vegetablechicken233',
  githubUrl: 'https://github.com/vegetablechicken233',
  siteUrl: 'https://vegetablechicken233.github.io',
  location: {
    zh: 'AI 系统工程 · 技术手记与架构专著',
    en: 'AI Systems Engineering · Architecture Monograph',
  },
  role: {
    zh: 'Xiyu Liu · AI 系统与 Harness 架构师',
    en: 'Xiyu Liu · AI Systems & Harness Architect',
  },
  availability: {
    zh: '专注生产级 Agent Harness 与长程运行时',
    en: 'Building Production Agent Harnesses & Durable Runtimes',
  },

  // === Hero 首屏文案与交互式范式对比 ===
  hero: {
    eyebrow: {
      zh: 'AI 系统工程 · Durable Runtime · Harness 架构',
      en: 'AI Systems Engineering · Durable Runtime · Harness Architecture',
    },
    headlinePrimary: {
      zh: 'Xiyu Liu',
      en: 'Xiyu Liu',
    },
    headlineHighlight: {
      zh: 'AI 系统与 Harness 架构师',
      en: 'AI Systems & Harness Architect',
    },
    description: {
      zh: '专注生产级 Agent Harness、长程任务运行时（Durable Runtime）、故障与风险数据飞轮，以及 AI Native 研发协作体系。把概率推理收束在确定性状态机、受控写路径与可回放门禁之中，让人只把精力留在真正关键的业务决策上。',
      en: 'Designing production Agent Harnesses, durable long-running runtimes, closed-loop risk & postmortem flywheels, and AI-Native engineering systems. Bounding probabilistic reasoning inside deterministic state machines, gated write paths, and replayable verification so humans focus on decisive judgment.',
    },
    primaryCta: {
      zh: '阅读方法论长文',
      en: 'Read Methodology',
    },
    secondaryCta: {
      zh: '拆解核心项目',
      en: 'Explore Systems',
    },
    // 首屏右侧「单会话长提示词堆砌 vs Task + Durable Harness + Agent Mesh」活体推演对比
    comparison: {
      title: {
        zh: '生产级 Agent 架构范式对比',
        en: 'Production Agent Paradigm Comparison',
      },
      caption: {
        zh: '点击切换对比：从 AI Plus 提示词堆砌走向 AI Native 确定性底座',
        en: 'Toggle to compare AI-Plus prompt pileups against an AI-Native harness',
      },
      modes: [
        {
          id: 'adhoc',
          label: { zh: '单会话长提示词堆砌', en: 'Prompt Pileup' },
          badge: { zh: 'AI Plus · 脆弱开环', en: 'AI Plus · Fragile' },
          summary: {
            zh: '把规则与流程硬塞进 20 万字操作手册，上下文衰减后模型直调外部写接口、漏传参数越过灰度直推全量，人从盯平台变成紧盯模型每一步。',
            en: 'Stuffs rules and runbooks into a 200K-char prompt; as attention decays, the model calls write APIs directly, drops canary parameters, and loses state on restart.',
          },
          steps: [
            {
              id: 'a1',
              step: '01',
              label: { zh: '20 万字手册塞进单会话', en: '200K-Char Runbook in One Session' },
              detail: {
                zh: '用自然语言祈祷模型遵守硬约束，规则越堆越薄',
                en: 'Hoping prose reminders enforce hard invariants',
              },
              status: 'risk',
            },
            {
              id: 'a2',
              step: '02',
              label: { zh: '长上下文注意力衰减', en: 'Long-Context Attention Decay' },
              detail: {
                zh: '多轮日志与历史稀释前置条件，遗忘关键门槛',
                en: 'Rolling history dilutes critical preconditions',
              },
              status: 'risk',
            },
            {
              id: 'a3',
              step: '03',
              label: { zh: '模型直调外部写接口', en: 'Model Calls Write APIs Directly' },
              detail: {
                zh: '幻觉漏传参数，越过灰度门禁直推生产全量',
                en: 'Dropped parameters bypass canary gates straight to 100%',
              },
              status: 'risk',
            },
            {
              id: 'a4',
              step: '04',
              label: { zh: '重启失忆 · 人盯模型每一步', en: 'State Lost · Babysitting Every Step' },
              detail: {
                zh: '跨昼夜会话中断无现场，人被迫人工兜底每个动作',
                en: 'Session resets wipe state; humans audit every move',
              },
              status: 'risk',
            },
          ],
          metrics: [
            {
              label: { zh: '写路径隔离', en: 'Write Boundary' },
              value: { zh: '模型直写', en: 'Direct Writes' },
              tone: 'risk',
            },
            {
              label: { zh: '跨昼夜容错', en: 'Durability' },
              value: { zh: '重启丢失', en: 'Session-Bound' },
              tone: 'risk',
            },
            {
              label: { zh: '人类角色', en: 'Human Focus' },
              value: { zh: '紧盯每一步', en: 'Babysitting' },
              tone: 'risk',
            },
          ],
        },
        {
          id: 'harness',
          label: { zh: 'Durable Harness', en: 'Durable Harness' },
          badge: { zh: 'AI Native · 确定性闭环', en: 'AI Native · Verified' },
          summary: {
            zh: 'Task + Durable Harness + Agent Mesh：权威现场外置、单写者命令队列原子推进、模型移出写路径只提提案，经语义指纹确认落库并反哺飞轮。',
            en: 'Task + Durable Harness + Agent Mesh: authoritative state externalized, atomic single-writer command queue, proposal-only model path, fingerprint-verified commits.',
          },
          steps: [
            {
              id: 'h1',
              step: '01',
              label: { zh: '权威任务现场外置', en: 'Externalized Authoritative State' },
              detail: {
                zh: '任务真相落库，每轮重读权威视图而非轻信会话',
                en: 'Reloads authoritative task facts instead of trusting chat',
              },
              status: 'verified',
            },
            {
              id: 'h2',
              step: '02',
              label: { zh: '单写者队列 + 节点电平自检', en: 'Single-Writer Queue & Level Check' },
              detail: {
                zh: '内存副本原子推进，核对平台现状且尊重人工干预',
                en: 'Atomic in-memory commit; reconciles real platform state',
              },
              status: 'verified',
            },
            {
              id: 'h3',
              step: '03',
              label: { zh: '模型移出写路径 · 只提提案', en: 'Model Off Write Path · Proposals' },
              detail: {
                zh: '输出影响预览与语义确认指纹，校验一致后落库',
                en: 'Generates impact preview & semantic confirmation hash',
              },
              status: 'verified',
            },
            {
              id: 'h4',
              step: '04',
              label: { zh: '介入与故障沉淀回知识飞轮', en: 'Failures Feed Knowledge Flywheel' },
              detail: {
                zh: '先例证据与五级防回归闭环，人只在决策点拍板',
                en: 'Verified precedents & guards keep humans at key gates',
              },
              status: 'verified',
            },
          ],
          metrics: [
            {
              label: { zh: '生产写路径', en: 'Model Writes' },
              value: { zh: '0 直连', en: '0 Direct' },
              tone: 'verified',
            },
            {
              label: { zh: '提交语义', en: 'Commit Mode' },
              value: { zh: '全生效/回滚', en: 'Atomic' },
              tone: 'verified',
            },
            {
              label: { zh: '人类角色', en: 'Human Focus' },
              value: { zh: '关键点拍板', en: 'Key Gates' },
              tone: 'verified',
            },
          ],
        },
      ] as HeroComparisonMode[],
    },
  },

  // === AI 工程方法论四步结构闭环 ===
  methodologyLoop: [
    {
      id: 'state-knowledge',
      step: '01',
      icon: 'compass',
      label: { zh: '权威现场与分层知识', en: 'Authoritative State & Layered Knowledge' },
      shortLabel: { zh: '权威现场', en: 'State & Knowledge' },
      tagline: {
        zh: '每轮从权威事实源重读现场，按需渐进披露知识',
        en: 'Reload authoritative task truth every turn; disclose knowledge progressively',
      },
      description: {
        zh: 'Prompt、RAG、Memory 与 Skill 本质上是知识在不同粒度与时机上的表达。禁用黑盒自动记忆，用任务权威事实与分层受控知识同时满足「存得全」与「看得准」。',
        en: 'Prompts, RAG, Memory, and Skills are just different carriers of knowledge. Disable black-box auto-memory; combine authoritative task state with progressive disclosure.',
      },
      antiPattern: {
        zh: '把所有操作手册和几百条禁令常驻进系统提示词，或者依赖跨会话黑盒记忆导致陈旧推断静默污染上下文。',
        en: 'Stuffing massive runbooks into permanent prompts or relying on opaque auto-memory that silently injects stale assumptions.',
      },
      practice: {
        zh: '区分个人草稿、共享任务现场（Task Context）与带复核条件的组织记忆，把实时规则和路标附着在工具可读返回值里。',
        en: 'Separate session scratchpads, shared task context, and revisit-gated org memory; embed live constraints directly in readable tool outputs.',
      },
      artifacts: {
        zh: ['权威任务状态视图（外置真相）', '四层受控知识与按需技能库', '附带路标的 Readable 工具契约'],
        en: ['Externalized Authoritative State', '4-Tier Controlled Knowledge & Skills', 'Self-Explaining Readable Tool Outputs'],
      },
      signal: { zh: '知识渐进披露', en: 'Progressive Disclosure' },
    },
    {
      id: 'deterministic-harness',
      step: '02',
      icon: 'layers',
      label: { zh: '确定性分工与业务原语', en: 'Deterministic Harness & Domain Primitives' },
      shortLabel: { zh: '确定性驾驭', en: 'Harness Control' },
      tagline: {
        zh: 'LLM proposes, code disposes —— 让模型压根没有犯错的能力',
        en: 'LLM proposes, code disposes — remove the capability to violate invariants',
      },
      description: {
        zh: '把状态推进、权限校验、幂等派发与数学计算交给确定性代码，把非结构化理解、异常研判与方案提案交给模型。工具暴露业务粒度动作，而非裸露底层 CRUD。',
        en: 'Keep state transitions, RBAC, idempotency, and math in deterministic code; use LLMs for fuzzy interpretation and proposals over domain-level actions rather than raw CRUD.',
      },
      antiPattern: {
        zh: '把外部平台写 API 直接包装成工具交给模型调用，并在提示词里反复叮嘱「千万不要跳过灰度审批」。',
        en: 'Exposing raw production write APIs directly to the model while begging it in prose not to skip canary checks.',
      },
      practice: {
        zh: '单写者命令队列原子落库 + 语义确认指纹 + 不可伪造身份注入与三维动态权限矩阵，系统级推进对 Agent 彻底封闭。',
        en: 'Single-writer atomic command queues, semantic confirmation hashes, non-forgeable caller identity, and deny-by-default 3D RBAC.',
      },
      artifacts: {
        zh: ['单写者命令队列与原子提交', '预览 + 语义指纹确认协议', '三维动态权限矩阵 f(role, op, status)'],
        en: ['Single-Writer Atomic Command Queue', 'Preview + Semantic Fingerprint Gate', '3D Dynamic RBAC f(role, op, status)'],
      },
      signal: { zh: '0 模型直写路径', en: '0 Direct Model Writes' },
    },
    {
      id: 'replay-verification',
      step: '03',
      icon: 'shield',
      label: { zh: '拟真回放与双轨验收', en: 'Full-Stack Replay & Dual-Track Eval' },
      shortLabel: { zh: '回放验收', en: 'Replay & Eval' },
      tagline: {
        zh: '零成本全栈回放守住确定性回归，真实产物验收闭环',
        en: 'Zero-cost full-stack replay for deterministic regressions plus live artifact proof',
      },
      description: {
        zh: '不靠模型主观宣称「已完成」。后端用有状态平台替身与可控业务时钟批量重放历史真实事故，前端用真实长数据在 1440px 与 390px 视口实机截图审校。',
        en: 'Never accept self-reported completion. Replay real historical incidents against stateful fakes and a controllable clock on the backend, and audit real dual-viewport renders on the frontend.',
      },
      antiPattern: {
        zh: '每次改完靠手工点几下或花钱盲跑大量在线模型评审，缺少可复现的确定性回放基线与真实数据验收。',
        en: 'Spot-checking manually or burning budget on noisy live LLM judges without deterministic replay fixtures.',
      },
      practice: {
        zh: '保留真实引擎、存储与工具入口构建全栈拟真回放台架；引入异构模型交叉质询，仅采纳可定位的反例与具体遗漏。',
        en: 'Keep real engine, storage, and tool paths in a stateful replay harness; run cross-model review accepting only concrete counterexamples.',
      },
      artifacts: {
        zh: ['可控时钟全栈拟真回放台架', '代码侧逐字证据核验器', '1440px / 390px 真机渲染闭环'],
        en: ['Controllable-Clock Replay Harness', 'Programmatic Literal Quote Verifier', '1440px / 390px Live Render Audit'],
      },
      signal: { zh: '全栈拟真回放', en: 'Full-Stack Replay' },
    },
    {
      id: 'anti-regression-flywheel',
      step: '04',
      icon: 'repeat',
      label: { zh: '五级防回归与代谢飞轮', en: '5-Tier Guardrails & Flywheel Metabolism' },
      shortLabel: { zh: '防回归飞轮', en: 'Flywheel' },
      tagline: {
        zh: '同类错犯两次就改环境，让知识飞轮带闸门与遗忘代谢',
        en: 'Upgrade the environment on the second repeat; pair flywheels with gates and decay',
      },
      description: {
        zh: '按杠杆从高到低固化教训：改架构 → 类型与依赖约束 → 报错写明改法的钩子检查 → 自动化测试 → 最后才写文档。用时间命中率与区分度淘汰泛化“空篮子”规则。',
        en: 'Encode lessons in strict leverage order: architecture → types → self-explaining hooks → automated tests → docs last. Decay overly broad rules by real hit rate and specificity.',
      },
      antiPattern: {
        zh: '踩坑后只在规范里追加一句口头提醒；或者把历史经验无门槛全量塞进知识库，导致噪声越积越厚。',
        en: 'Appending prose reminders after incidents, or letting unverified lessons pile up in a knowledge base without pruning.',
      },
      practice: {
        zh: '把事故复盘沉淀为带证据校验的先例模式，在变更前精准召回拦截；通过离线每日巡检防止工具链静默退化。',
        en: 'Distill postmortems into evidence-checked precedents for pre-merge recall, backed by offline daily checks against toolchain drift.',
      },
      artifacts: {
        zh: ['五级防回归固化阶梯', '时间 × 区分度模式评分代谢', '离线每日环境巡检与回归门禁'],
        en: ['5-Tier Anti-Regression Ladder', 'Time × Specificity Pattern Decay', 'Offline Daily Environment Checks'],
      },
      signal: { zh: '5 级防回归闭环', en: '5-Tier Guardrails' },
    },
  ] satisfies MethodologyNode[],

  // === 克制工程指标卡（仅展示抽象工程/架构事实）===
  metrics: [
    {
      id: 'delivery-levels',
      prefix: 'L0 → L',
      value: 4,
      label: { zh: 'Agentic 交付演进路径', en: 'Agentic Delivery Evolution' },
      caption: {
        zh: '从人工接力到分级授权自治',
        en: 'From manual relay to tiered autonomy',
      },
    },
    {
      id: 'write-paths',
      value: 0,
      unit: { zh: '条写路径', en: 'write paths' },
      label: { zh: '模型直连生产写接口', en: 'Direct Model Write Paths' },
      caption: {
        zh: '生产写操作绝不由模型直连外部平台',
        en: 'Production writes never bypass the runtime',
      },
    },
    {
      id: 'core-engines',
      value: 3,
      unit: { zh: '大核心引擎', en: 'core engines' },
      label: { zh: '生产级架构支柱', en: 'Production System Pillars' },
      caption: {
        zh: '长程运行时 · 复盘/风控飞轮 · 近无损压缩',
        en: 'Durable runtime · risk flywheel · compaction',
      },
    },
    {
      id: 'guardrail-tiers',
      value: 5,
      unit: { zh: '级防回归', en: 'guardrail tiers' },
      label: { zh: '环境优先固化阶梯', en: 'Anti-Regression Ladder' },
      caption: {
        zh: '架构 → 类型 → 钩子检查 → 自动化测试 → 文档',
        en: 'Architecture → types → hooks → tests → docs',
      },
    },
  ] as ProofMetric[],

  // === 核心能力矩阵（直接关联 3 篇方法论长文与 3 个深度架构项目）===
  capabilities: [
    {
      id: 'durable-runtime',
      icon: 'cpu',
      title: { zh: '长程任务运行时与 Harness', en: 'Durable Runtime & Agent Harness' },
      subtitle: {
        zh: '面向跨昼夜、不可逆生产流程的确定性执行底座',
        en: 'Deterministic execution substrate for multi-day, irreversible production flows',
      },
      summary: {
        zh: '融合单写者命令队列的原子推进与控制器电平式自检的一半，把模型彻底移出生产写路径。用业务粒度组合节点、预览语义指纹与任务域对话账本，实现可回放、可审计的 L3→L4 演进架构。',
        en: 'Combines single-writer atomic command queues with half of a level-triggered controller loop, removing LLMs from direct write paths via composite nodes, semantic confirmation hashes, and full-stack replay.',
      },
      highlights: {
        zh: [
          '单写者命令队列 + 内存副本原子推进与结构化 diff',
          '节点电平式现状核对，尊重人工外部干预不强行覆盖',
          '预览 → 语义确认指纹 → 重算落库，消除高频心跳漂移',
          '有状态平台替身 + 可控时钟驱动的全栈拟真回放台架',
        ],
        en: [
          'Single-writer command queue with atomic copy-on-write evaluation',
          'Level-triggered reconciliation that respects manual external pauses',
          'Preview → semantic fingerprint → recompute commit without drift',
          'Full-stack stateful replay harness with controllable virtual clock',
        ],
      },
      relatedArticleSlugs: ['harness-workflow-loop-multiagent', 'ai-native-sdlc-agent-mesh'],
      relatedProjectSlugs: ['durable-agentic-runtime'],
      stack: ['Durable Runtime', 'Command Queue', 'Level-Triggered Node', 'Outbox', 'Replay Harness'],
    },
    {
      id: 'flywheel-governance',
      icon: 'shield-check',
      title: { zh: '复盘/风控飞轮与 DDD 工具层', en: 'Risk Flywheel & DDD Agent Tooling' },
      subtitle: {
        zh: '以干净六边形核心承载先例证据召回与三维权限边界',
        en: 'Hexagonal clean core powering precedent risk recall and 3D RBAC guardrails',
      },
      summary: {
        zh: '打通「事故复盘自治 → 增量模式图谱 → 变更前风险拦截」一体双闭环。坚持匹配先例而非凭空造风险，以衍生状态机消灭非法态，通过可读返回与不可伪造身份把规矩附着在数据与接口边界上。',
        en: 'Connects automated postmortems, an evidence-verified pattern graph, and pre-merge risk recall. Eliminates invalid states with a derived FSM and binds constraints to readable tool outputs and 3D RBAC.',
      },
      highlights: {
        zh: [
          '零框架依赖 Clean Core + 三段式写序 + Transactional Outbox',
          '不落库衍生状态机（Derived FSM），从结构上消灭状态漂移',
          '程序化逐字证据核验 + 时间与区分度驱动的模式代谢',
          'Readable 自解释工具返回 + 不可伪造身份与三维权限矩阵',
        ],
        en: [
          'Zero-framework Clean Core, 3-step write order & Transactional Outbox',
          'Unpersisted Derived FSM making illegal states unrepresentable',
          'Programmatic literal quote verifier with time × specificity decay',
          'Self-explaining Readable tool outputs & deny-default 3D RBAC',
        ],
      },
      relatedArticleSlugs: ['harness-workflow-loop-multiagent', 'personal-ai-engineering-os'],
      relatedProjectSlugs: ['postmortem-risk-flywheel'],
      stack: ['Hexagonal Clean Core', 'Derived FSM', 'Transactional Outbox', 'DDD Tooling', '3D RBAC'],
    },
    {
      id: 'context-engineering',
      icon: 'network',
      title: { zh: '近无损上下文压缩与运行时引擎', en: 'Context Compaction & Runtime Engines' },
      subtitle: {
        zh: '以严格数学不变式守护长程会话记忆保真与零阻塞并发',
        en: 'Mathematical invariants guarding long-horizon context fidelity and lock-free concurrency',
      },
      summary: {
        zh: '从第一性原理重构 Agent 上下文治理：围绕 YEF 替换不变式与 15 条可执行硬约束拆分 SPI 管道，以规则旁路保真硬事实、后台无锁异步压缩消除主路径延迟，并用 CRDT 单调合并保证多实例不丢不回退。',
        en: 'Re-architects context management around the YEF replacement invariant and 15 executable constraints, pairing deterministic bypass extractors with lock-free async compaction and CRDT monotonic joins.',
      },
      highlights: {
        zh: [
          'YEF 精确单边界替换不变式（不重复、无缺口、保序、原子呈现）',
          '5 层单一职责 SPI 拆分，机制固定与阈值/边界策略可插拔',
          '工具失败栈、已读/改文件与工作区规则确定性旁路保真',
          '无锁只追加日志 + CRDT 单调 join 与 min(prune, cutoff) 防丢证明',
        ],
        en: [
          'YEF single-boundary replacement invariant (no dupes, gaps, or split pairs)',
          '5-layer single-responsibility SPI decoupling mechanism from policy',
          'Deterministic bypass extraction for tool errors, touched files & rules',
          'Lock-free append-only CRDT join & min(prune, cutoff) no-loss proof',
        ],
      },
      relatedArticleSlugs: ['harness-workflow-loop-multiagent', 'ai-native-sdlc-agent-mesh'],
      relatedProjectSlugs: ['near-lossless-context-compaction', 'durable-agentic-runtime'],
      stack: ['Context Engineering', 'YEF Invariant', 'CRDT Monotonic Join', 'SPI Pipeline', 'Async Engine'],
    },
    {
      id: 'ai-native-os',
      icon: 'sparkles',
      title: { zh: 'AI Native 研发协作与工程 OS', en: 'AI-Native SDLC & Engineering OS' },
      subtitle: {
        zh: '从 Agent Mesh 平台底座到个人多层防回归研发环境',
        en: 'From Agent Mesh collaboration platforms to layered personal anti-regression workflows',
      },
      summary: {
        zh: '面向 L4 自治设计 Agent Mesh、Capability Registry 与三层共享 Task Context，以有效闭环率替代工具虚荣指标；在个人侧用四层可控知识、跨客户端钩子、异构模型对抗评审与每日离线巡检持续抬升工程基线。',
        en: 'Designs Agent Mesh, Capability Registry, and 3-tier shared task context for L4 autonomy; enforces a 4-tier personal knowledge OS, cross-client hooks, adversarial model review, and offline daily checks.',
      },
      highlights: {
        zh: [
          'Agent Mesh + Capability Registry，将集成复杂度从 m×n 降至 m+n',
          '四层可控知识体系：关闭黑盒自动记忆，业务记忆随代码 Git 演进',
          '五级防回归秩序：架构 → 类型 → 报错自带改法的检查 → 测试 → 文档',
          '跨客户端软链治理、异构模型反例评审与每日离线自检套件',
        ],
        en: [
          'Agent Mesh + Capability Registry cutting integration from m×n to m+n',
          '4-tier controlled knowledge OS with black-box auto-memory disabled',
          '5-tier anti-regression order prioritizing structure over prose rules',
          'Cross-client symlinks, adversarial review & offline daily self-checks',
        ],
      },
      relatedArticleSlugs: ['ai-native-sdlc-agent-mesh', 'personal-ai-engineering-os'],
      relatedProjectSlugs: ['postmortem-risk-flywheel', 'near-lossless-context-compaction'],
      stack: ['Agent Mesh', 'Capability Registry', 'Shared Context', 'Static Hooks', 'Multi-Model Review'],
    },
  ] satisfies CapabilityDimension[],

  // === 联系与页脚 ===
  contact: {
    eyebrow: { zh: '交流与技术探讨', en: 'CONNECT & DISCUSS' },
    title: {
      zh: '对 Agent Harness、长程运行时或 AI Native 工程体系感兴趣？',
      en: 'Interested in Agent Harnesses, Durable Runtimes, or AI-Native Systems?',
    },
    description: {
      zh: '欢迎通过 GitHub 交流生产级 Agent 底座、确定性架构取舍与上下文工程实践。随时可按 ⌘K 检索全站长文与系统剖析。',
      en: 'Happy to exchange notes on production agent harnesses, deterministic system trade-offs, and context engineering via GitHub. Press ⌘K anytime to search essays and deep dives.',
    },
    copySiteCta: { zh: '复制主页链接', en: 'Copy Site URL' },
    copiedNotice: { zh: '链接已复制', en: 'URL Copied' },
    githubCta: { zh: '访问 GitHub', en: 'GitHub Profile' },
  },
}
