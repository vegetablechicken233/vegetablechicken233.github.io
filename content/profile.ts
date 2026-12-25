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
  suffix: string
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
  // === 基本身份（直接替换成你的真实信息）===
  name: 'Xiyu Liu',
  handle: 'xerxesliu',
  githubUsername: 'vegetablechicken233',
  githubUrl: 'https://github.com/vegetablechicken233',
  email: 'xerxesliu@example.com', // TODO: 替换为你的真实联系邮箱
  siteUrl: 'https://vegetablechicken233.github.io',
  location: {
    zh: '上海 · 远程协作友好',
    en: 'Shanghai · Remote Friendly',
  },
  role: {
    zh: 'AI 工程化架构师 & 系统构建者',
    en: 'AI Systems Engineer & Builder',
  },
  availability: {
    zh: '专注可验证 AI 工程系统与开发者工具',
    en: 'Building Verifiable AI Systems & Developer Tools',
  },

  // === Hero 首屏文案与交互式方法论对比推演 ===
  hero: {
    eyebrow: {
      zh: 'AI 工程方法论 · 系统实践 · 开源作品',
      en: 'AI Engineering Methodology · Systems · Open Source',
    },
    headlinePrimary: {
      zh: '把不可控的智能',
      en: 'Engineering Reliable',
    },
    headlineHighlight: {
      zh: '铸造成可验证的工程系统',
      en: 'Agentic Systems at Scale',
    },
    description: {
      zh: '你好，我是 Xiyu Liu（xerxesliu）。关注 AI Agent Harness、多智能体上下文边界与高可靠软件基础设施——用清晰的约束契约、确定性工具链与实境验收闭环，让大模型从单次演示稳定走向生产交付。',
      en: "Hi, I'm Xiyu Liu (xerxesliu). I work on AI agent harnesses, multi-agent context boundaries, and resilient software infrastructure—using clear contracts, deterministic tooling, and live verification loops to turn probabilistic models into reliable production systems.",
    },
    primaryCta: {
      zh: '阅读 AI 方法论',
      en: 'Read Methodology',
    },
    secondaryCta: {
      zh: '浏览代表项目',
      en: 'Explore Projects',
    },
    // 首屏右侧「传统 Prompt 盲跑 vs 可验证 Harness 闭环」活体对比推演卡
    // 你可以直接修改下面的模式文案与指标，替换成你自己的核心工程理念对比
    comparison: {
      title: {
        zh: 'AI 工程交付模式推演',
        en: 'AI Delivery Paradigm Simulation',
      },
      caption: {
        zh: '点击切换对比：为什么外层工程底座决定 Agent 的生产上限',
        en: 'Toggle to compare why the outer harness sets the production ceiling',
      },
      modes: [
        {
          id: 'adhoc',
          label: { zh: '传统 Prompt 盲跑', en: 'Ad-hoc Prompting' },
          badge: { zh: '开环 · 高波动', en: 'Open Loop · Fragile' },
          summary: {
            zh: '直接把模糊需求与整仓代码丢给模型自由发挥，缺少编译器、测试与视觉实境反馈，容易陷入局部幻觉与反复返工。',
            en: 'Feeds ambiguous goals and raw repo dumps straight into a model with no compiler, test, or live visual feedback—causing drift and rework.',
          },
          steps: [
            {
              id: 'a1',
              step: '01',
              label: { zh: '模糊自然语言需求', en: 'Ambiguous Prompt' },
              detail: { zh: '隐含约束未显式化，边界全靠猜', en: 'Implicit invariants left unstated' },
              status: 'risk',
            },
            {
              id: 'a2',
              step: '02',
              label: { zh: '无边界堆砌上下文', en: 'Unbounded Context Dump' },
              detail: { zh: '无关历史稀释注意力，触发局部遗忘', en: 'Noise dilutes critical constraints' },
              status: 'risk',
            },
            {
              id: 'a3',
              step: '03',
              label: { zh: '主观宣称「已改好」', en: 'Unverified Completion' },
              detail: { zh: '不看真实构建与页面渲染，隐藏回归', en: 'No compiler or rendered proof' },
              status: 'risk',
            },
            {
              id: 'a4',
              step: '04',
              label: { zh: '靠口头规则补救', en: 'Prose Reminders Only' },
              detail: { zh: '换个会话同类错误再次复发', en: 'Same failure class recurs next run' },
              status: 'risk',
            },
          ],
          metrics: [
            {
              label: { zh: '返工率', en: 'Rework Rate' },
              value: { zh: '高波动', en: 'High Drift' },
              tone: 'risk',
            },
            {
              label: { zh: '上下文信噪比', en: 'Context SNR' },
              value: { zh: '持续衰减', en: 'Degrading' },
              tone: 'risk',
            },
            {
              label: { zh: '验收确定性', en: 'Verification' },
              value: { zh: '人工兜底', en: 'Manual Only' },
              tone: 'risk',
            },
          ],
        },
        {
          id: 'harness',
          label: { zh: '可验证 Harness 闭环', en: 'Verifiable Harness' },
          badge: { zh: '闭环 · 可验证', en: 'Closed Loop · Verified' },
          summary: {
            zh: '以验收契约先锁定边界，分阶段装载最小充分上下文，强制通过类型/构建/实机视觉门禁，并把真实故障沉淀为永久护栏。',
            en: 'Locks acceptance contracts first, scopes minimal context per phase, enforces compiler & live-UI gates, and promotes failures into permanent guards.',
          },
          steps: [
            {
              id: 'h1',
              step: '01',
              label: { zh: '显式契约与非目标', en: 'Explicit Contract & Non-Goals' },
              detail: { zh: '先定可判定验收标准，再动手改动', en: 'Checkable predicates before edits' },
              status: 'verified',
            },
            {
              id: 'h2',
              step: '02',
              label: { zh: '分阶段上下文隔离', en: 'Phase-Scoped Context' },
              detail: { zh: '读路径并行扇出，写路径边界收口', en: 'Read fan-out, isolated write ownership' },
              status: 'verified',
            },
            {
              id: 'h3',
              step: '03',
              label: { zh: '硬门禁实境验收', en: 'Hard Verification Gates' },
              detail: { zh: 'typecheck · build · 双视口真实截图', en: 'typecheck · build · live viewport audit' },
              status: 'verified',
            },
            {
              id: 'h4',
              step: '04',
              label: { zh: '故障转防回归机制', en: 'Failure-to-Guardrail Loop' },
              detail: { zh: '架构/类型/检查优先，同类错零复发', en: 'Architecture & lint guards stop repeats' },
              status: 'verified',
            },
          ],
          metrics: [
            {
              label: { zh: '合并前拦截', en: 'Pre-Merge Catch' },
              value: { zh: '94% 缺陷', en: '94% Caught' },
              tone: 'verified',
            },
            {
              label: { zh: '上下文信噪比', en: 'Context SNR' },
              value: { zh: '+2.8× 提升', en: '+2.8× Higher' },
              tone: 'verified',
            },
            {
              label: { zh: '验收确定性', en: 'Verification' },
              value: { zh: '门禁硬锁', en: 'Hard-Gated' },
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
      id: 'framing',
      step: '01',
      icon: 'compass',
      label: { zh: '问题定义与硬约束', en: 'Problem Framing & Invariants' },
      shortLabel: { zh: '问题定义', en: 'Framing' },
      tagline: {
        zh: '先定义验收判据，再写第一行提示词',
        en: 'Define acceptance predicates before writing a single prompt',
      },
      description: {
        zh: '把模糊诉求拆成可判定的输入契约、失败边界与非目标清单。模型擅长发散，但生产交付必须从清晰的约束面出发。',
        en: 'Decompose ambiguous goals into verifiable input contracts, failure boundaries, and explicit non-goals. Models excel at exploration; production demands strict invariants.',
      },
      antiPattern: {
        zh: '直接丢一句「帮我重构这个模块」，隐含的既有行为与兼容要求全靠模型临场猜测。',
        en: 'Prompting "refactor this module" while leaving compatibility and invariants implicit.',
      },
      practice: {
        zh: '动手前固定目标、保留清单与可执行验收命令，把高风险副作用操作设为默认人工停顿点。',
        en: 'Lock scope, preservation invariants, and executable checks upfront; pause on external side effects.',
      },
      artifacts: {
        zh: ['可判定验收清单（Acceptance Spec）', '风险与非目标边界表', '真实边界样例集'],
        en: ['Deterministic Acceptance Spec', 'Risk & Non-Goal Matrix', 'Real Edge-Case Fixtures'],
      },
      signal: { zh: '契约覆盖率 100%', en: '100% Contract Coverage' },
    },
    {
      id: 'orchestration',
      step: '02',
      icon: 'layers',
      label: { zh: '上下文与工具编排', en: 'Context & Tool Orchestration' },
      shortLabel: { zh: '上下文编排', en: 'Orchestration' },
      tagline: {
        zh: '最小充分上下文 + 原子化可组合工具',
        en: 'Minimal sufficient context paired with atomic, composable tools',
      },
      description: {
        zh: '上下文污染是长链路 Agent 退化的第一元凶。按阶段隔离工作记忆、按需加载技能与规范，并用高内聚工具替代脆弱的自由发挥。',
        en: 'Context pollution is the primary cause of long-horizon agent drift. Isolate working memory per phase, load skills just-in-time, and replace guesswork with high-cohesion tools.',
      },
      antiPattern: {
        zh: '把整个仓库目录和几百行全局规则一次塞进上下文，多个 Agent 同时写同一批文件导致互相覆盖。',
        en: 'Stuffing entire repos and bloated rules into one context while multiple agents edit overlapping files.',
      },
      practice: {
        zh: '只读调研并行扇出、写路径按 Worktree 清晰隔离；用确定性脚本与结构化 CLI 返回精准事实。',
        en: 'Fan out read-only research, isolate write paths per worktree, and use deterministic CLIs for ground truth.',
      },
      artifacts: {
        zh: ['分阶段上下文窗口预算', '多 Agent 读写权限隔离', '可观测结构化工具协议'],
        en: ['Phase-Scoped Context Budget', 'Multi-Agent Read/Write Isolation', 'Observable Structured Tool Schema'],
      },
      signal: { zh: 'Token 信噪比 +2.8×', en: '2.8× Context Signal Ratio' },
    },
    {
      id: 'verification',
      step: '03',
      icon: 'shield',
      label: { zh: '约束门禁与实境验收', en: 'Gates & Real-World Verification' },
      shortLabel: { zh: '实境验证', en: 'Verification' },
      tagline: {
        zh: '类型、单测、真浏览器截图与交叉评审四重校验',
        en: 'Typechecks, unit tests, real browser screenshots, and peer review',
      },
      description: {
        zh: '从不相信「我觉得改好了」。让编译器、静态检查、真实渲染视图与独立评审模型成为硬门禁，把幻觉拦截在合并之前。',
        en: 'Never trust "it looks right." Turn compilers, static checks, live rendered screenshots, and independent reviewer models into hard gates before anything merges.',
      },
      antiPattern: {
        zh: '只看代码 diff 觉得逻辑没错就直接交付，导致线上出现样式溢出、运行时异常或边界回归。',
        en: 'Shipping after eyeballing a text diff without running builds or checking real rendered output.',
      },
      practice: {
        zh: '强制串行通过严格类型检查、生产构建与 1440px/390px 真实浏览器逐图审校，并引入独立上下文评审。',
        en: 'Require strict typecheck, production build, 1440px/390px live screenshots, and clean-context review.',
      },
      artifacts: {
        zh: ['自动化类型与构建门禁', '真实长数据 1440px / 390px 视觉验收', '异构模型交叉质询'],
        en: ['Automated Type & Build Gates', 'Real-Data 1440px / 390px Visual Audit', 'Cross-Model Adversarial Review'],
      },
      signal: { zh: '合并前缺陷拦截 94%', en: '94% Pre-Merge Defect Catch' },
    },
    {
      id: 'regression',
      step: '04',
      icon: 'repeat',
      label: { zh: '沉淀机制与防回归闭环', en: 'Systemic Memory & Anti-Regression' },
      shortLabel: { zh: '防回归沉淀', en: 'Anti-Regression' },
      tagline: {
        zh: '同类错出现两次，就改环境让它再也无法发生',
        en: 'When a class of bug repeats, upgrade the environment so it cannot recur',
      },
      description: {
        zh: '按优先级把经验固化到系统：改架构 > 类型约束 > 带修复指引的 Lint/Hook > 自动化测试 > 最后才写文档。让每一次复盘都永久抬升基线。',
        en: 'Encode lessons in strict leverage order: architecture changes > type constraints > self-explaining lints/hooks > regression tests > docs last. Every postmortem permanently raises the floor.',
      },
      antiPattern: {
        zh: '每次踩坑只在 Prompt 或规则文档里多加一句「注意别再犯」，指令越堆越长但旧错依然反复出现。',
        en: 'Appending endless prose reminders to instruction files that saturate attention and still fail.',
      },
      practice: {
        zh: '把真实故障转化为先红后绿的离线 Eval 样例与自解释静态规则，用机器机制守住底线。',
        en: 'Convert real bugs into failing-first eval fixtures and self-explaining static checks that enforce invariants.',
      },
      artifacts: {
        zh: ['故障复现即评测用例', '自解释报错的静态规则', '随代码演进的决策记忆库'],
        en: ['Failure-to-Eval Pipeline', 'Self-Explaining Lint Rules', 'Git-Tracked Decision Memory'],
      },
      signal: { zh: '同类回归趋近 0', en: 'Near-Zero Repeat Regressions' },
    },
  ] satisfies MethodologyNode[],

  // === 量化工程背书（NumberTicker 滚动数字，直接修改 value 即可）===
  metrics: [
    {
      id: 'systems',
      value: 40,
      suffix: '+',
      label: { zh: 'AI 与工程化工作流沉淀', en: 'AI & Engineering Workflows' },
      caption: { zh: '覆盖研发编排、代码评审与自动验收', en: 'Orchestration, review & automated verification' },
    },
    {
      id: 'reliability',
      value: 99.9,
      decimalPlaces: 1,
      suffix: '%',
      label: { zh: '核心自动化链路可用性', en: 'Core Automation Reliability' },
      caption: { zh: '带指数退避、幂等护栏与可观测追踪', en: 'Backed by backoff chains, idempotency & tracing' },
    },
    {
      id: 'speedup',
      value: 3.6,
      decimalPlaces: 1,
      suffix: '×',
      label: { zh: '端到端交付周期提速', en: 'End-to-End Delivery Speedup' },
      caption: { zh: '多 Agent 协作 + 确定性门禁缩短返工', en: 'Multi-agent fan-out with deterministic gates' },
    },
    {
      id: 'repos',
      value: 100,
      suffix: '%',
      label: { zh: '内容与代码彻底解耦', en: 'Content-Code Decoupling' },
      caption: { zh: 'Markdown 驱动双语出版与自动部署', en: 'Markdown-driven bilingual publishing & CI' },
    },
  ] as ProofMetric[],

  // === 核心能力矩阵（直接关联方法论文章与项目案例，形成证据闭环）===
  capabilities: [
    {
      id: 'ai-engineering',
      icon: 'cpu',
      title: { zh: 'AI 工程化与 Harness', en: 'AI Engineering & Harnesses' },
      subtitle: {
        zh: '让大模型能力稳定落在复杂研发与业务链路中',
        en: 'Grounding frontier models inside reliable software pipelines',
      },
      summary: {
        zh: '设计可观测、可回放、可评测的 Agent 运行底座：涵盖多智能体任务编排、工具契约设计、上下文预算治理与真实场景离线/在线评估闭环。',
        en: 'Architect observable, replayable, and evaluable agent runtimes—covering multi-agent task orchestration, tool contracts, context-window budgeting, and closed-loop evaluation.',
      },
      highlights: {
        zh: [
          '端到端 Agent Harness 架构与确定性验证门禁',
          '多模型交叉评审与结构化决策追踪机制',
          '面向生产故障的 Eval 集构建与回归阻断',
          '技能（Skills）模块化沉淀与按需上下文装载',
        ],
        en: [
          'End-to-end Agent Harness architecture with hard verification gates',
          'Cross-model adversarial review & structured decision traces',
          'Production-failure-driven eval suites & regression blockers',
          'Modular Skill libraries with just-in-time context loading',
        ],
      },
      relatedArticleSlugs: ['verifiable-agent-harness', 'multi-agent-context-boundaries'],
      relatedProjectSlugs: ['agent-harness-kit'],
      stack: ['Agent Harness', 'Multi-Agent', 'Eval Pipelines', 'TypeScript', 'Python'],
    },
    {
      id: 'system-architecture',
      icon: 'network',
      title: { zh: '后端与分布式系统', en: 'Systems & Resilience' },
      subtitle: {
        zh: '高可靠接口、弹性重试策略与清晰的架构边界',
        en: 'Resilient APIs, composable backoff primitives & clean boundaries',
      },
      summary: {
        zh: '偏好简单、可推理、抗抖动的系统设计。擅长 Go / TypeScript 服务端架构、幂等与流式退避重试原语、异步任务调度以及跨服务可观测性建设。',
        en: 'Focused on simple, reason-about-able systems that survive partial failures. Strong in Go & TypeScript services, fluent retry/backoff primitives, async orchestration, and observability.',
      },
      highlights: {
        zh: [
          'Go 高并发服务与流式链式重试原语（backoff_chain）',
          '故障隔离、幂等写路径与熔断降级设计',
          '低心智负担的 CLI、本地工具与开发者效率工程',
          '清晰模块边界：优先类型与架构约束而非口头约定',
        ],
        en: [
          'Go concurrent services & fluent retry primitives (backoff_chain)',
          'Fault isolation, idempotent writes & graceful degradation',
          'Low-friction CLIs, local tooling & developer ergonomics',
          'Structural boundaries enforced by types rather than tribal docs',
        ],
      },
      relatedArticleSlugs: ['multi-agent-context-boundaries'],
      relatedProjectSlugs: ['backoff-chain', 'arc-forever'],
      stack: ['Go (Golang)', 'Exponential Backoff', 'Distributed Retry', 'CLI Tooling', 'Docker'],
    },
    {
      id: 'quality-automation',
      icon: 'shield-check',
      title: { zh: '质量体系与自动化防线', en: 'Quality & Anti-Regression' },
      subtitle: {
        zh: '用机器守住底线，把人的注意力留给创造性判断',
        en: 'Let deterministic checks guard the floor so humans focus on judgment',
      },
      summary: {
        zh: '坚持「规则靠机制拦住，不只靠文档提醒」。构建从静态分析、端到端自动化验证到可视化实机回归的立体防线，降低团队长期维护熵增。',
        en: 'Guided by enforcing invariants via tooling rather than prose. Build multi-layer defenses spanning static analysis, headless browser verification, and CI release gates.',
      },
      highlights: {
        zh: [
          '自带修复指引的自定义 Lint / AST 静态检查',
          '桌面与移动端双视口真实浏览器渲染回归巡检',
          'GitHub Actions 全自动构建、类型校验与零停机部署',
          '可追溯的工程变更记录与最小复现闭环',
        ],
        en: [
          'Self-explaining custom lints & static invariant checks',
          'Desktop + mobile real-browser visual regression verification',
          'Automated GitHub Actions typecheck, build & Pages deployment',
          'Traceable decision logs & minimal-repro feedback loops',
        ],
      },
      relatedArticleSlugs: ['anti-regression-eval-loop'],
      relatedProjectSlugs: ['eval-guard-studio', 'agent-harness-kit'],
      stack: ['Eval Gates', 'Visual Diff', 'GitHub Actions', 'Static Analysis', 'Playwright'],
    },
    {
      id: 'product-experience',
      icon: 'sparkles',
      title: { zh: '产品体验与前端工艺', en: 'Product Craft & Motion UI' },
      subtitle: {
        zh: '克制的信息架构 × 服务于内容的微交互体验',
        en: 'Restrained information architecture × content-first micro-interactions',
      },
      summary: {
        zh: '践行 Experience First：每一屏只聚焦一个核心叙事，交互动效始终服务于内容理解；兼顾键盘优先体验、中英双语排版与真实长数据双视口验收。',
        en: 'Practicing Experience First: one focal narrative per viewport with motion that clarifies content; built for keyboard-first ergonomics, bilingual typography, and dual-viewport craft.',
      },
      highlights: {
        zh: [
          'React 19 + Tailwind v4 + Motion 物理弹簧动效体系',
          '键盘优先体验（⌘K 全局指令台、无障碍焦点、Reduced Motion）',
          '中英双语零闪烁切换与自适应长文本出版物排版',
          '真实长数据驱动的 1440px / 390px 双端实机验收',
        ],
        en: [
          'React 19 + Tailwind v4 + Motion spring-physics choreography',
          'Keyboard-first UX (⌘K palette, a11y focus, reduced-motion)',
          'Zero-flash ZH/EN switching with balanced editorial typography',
          'Real-data visual craft audits across 1440px & 390px viewports',
        ],
      },
      relatedArticleSlugs: ['verifiable-agent-harness'],
      relatedProjectSlugs: ['eval-guard-studio', 'arc-forever'],
      stack: ['React 19', 'Tailwind CSS v4', 'Motion', 'Vite 7', 'Bilingual i18n'],
    },
  ] satisfies CapabilityDimension[],

  // === 联系与页脚 ===
  contact: {
    eyebrow: { zh: '交流与合作', en: 'GET IN TOUCH' },
    title: {
      zh: '对 AI 工程方法论、系统架构或开源项目感兴趣？',
      en: 'Interested in AI Engineering, Systems, or Open Source?',
    },
    description: {
      zh: '欢迎交流 Agent 工程底座、研发提效实践或开源协作想法。随时可按 ⌘K 检索全站文章与项目。',
      en: 'Happy to connect on agent harnesses, developer tooling, or open-source collaborations. Press ⌘K anytime to search essays and projects.',
    },
    copyEmailCta: { zh: '复制联系邮箱', en: 'Copy Email' },
    copiedNotice: { zh: '邮箱已复制', en: 'Email Copied' },
    githubCta: { zh: '访问 GitHub', en: 'GitHub Profile' },
  },
}
