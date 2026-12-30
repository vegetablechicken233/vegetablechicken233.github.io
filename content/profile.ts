export type Locale = 'zh' | 'en'

export interface BilingualText {
  zh: string
  en: string
}

export interface PublicLinkItem {
  title: BilingualText
  description: BilingualText
  url: string
  meta: BilingualText
}

export const SITE_PROFILE = {
  name: 'Xiyu Liu',
  handle: 'xerxesliu',
  githubUsername: 'vegetablechicken233',
  githubUrl: 'https://github.com/vegetablechicken233',
  siteUrl: 'https://vegetablechicken233.github.io',
  rssPath: '/rss.xml',

  intro: {
    zh: '软件工程师，平时主要做 Agent 运行时、工程基础设施与研发协作相关的工作。这里记录一些系统设计笔记、踩坑复盘与方法论思考。',
    en: 'Software engineer working on agent runtimes, engineering infrastructure, and developer collaboration systems. This blog collects system design notes, engineering lessons, and essays.',
  },

  about: {
    paragraphs: {
      zh: [
        '我是 Xiyu Liu（xerxesliu），一名软件工程师。日常工作围绕 Agent 运行时、工程基础设施与研发协作工具展开，主要关心如何让包含大模型能力的系统在真实生产环境里保持确定性、可观测与可维护。',
        '这个站点是我用来整理长期思考的技术博客。文章大多来自实际工程里的设计取舍与踩坑记录——包括跨昼夜任务的 Durable Runtime、基于状态机的 Agent Harness 工程实现、长对话上下文压缩，以及围绕 SDLC 的多 Agent 协作方式。',
        '写下来主要是为了把模糊的直觉理顺成可验证的结构，如果其中的某些笔记也能帮到遇到类似问题的同行，那就更好了。',
      ],
      en: [
        'I am Xiyu Liu (xerxesliu), a software engineer working on agent runtimes, engineering infrastructure, and developer collaboration systems. Most of my day-to-day work focuses on keeping LLM-assisted systems predictable, observable, and maintainable in production.',
        'This site is a personal technical blog for organizing long-form notes—covering durable runtimes for long-running tasks, state-machine-based agent harness engineering, context compaction invariants, and task-centric collaboration across the software delivery lifecycle.',
        'Writing is primarily a way for me to turn rough engineering intuition into clear, testable structure. If any of these notes save someone else a few dead ends, all the better.',
      ],
    },
    focusAreas: {
      zh: [
        '长程任务运行时与确定性 Agent Harness（状态机、单写者队列、幂等与离线回放）',
        '上下文治理与长对话压缩（不变量设计、旁路保真与异步并发控制）',
        '基于状态机的 Agent Harness 工程实现（六边形内核、衍生状态机、Outbox 与确定性工具边界）',
        '研发协作体系与个人 AI 辅助工程环境（跨流程协作、防回归检查与验证习惯）',
      ],
      en: [
        'Durable task runtimes and deterministic agent harnesses (state machines, single-writer queues, idempotency, and offline replay)',
        'Context engineering and long-horizon compaction (replacement invariants, deterministic bypass extraction, lock-free concurrency)',
        'State-machine-based agent harness engineering (hexagonal clean core, derived state machines, outbox reliability, and deterministic tool boundaries)',
        'SDLC collaboration systems and personal AI engineering setups (cross-stage coordination, anti-regression guardrails, and verification)',
      ],
    },
    publicLinks: [
      {
        title: {
          zh: 'ai-native-sdlc（开源方案文档与架构图）',
          en: 'ai-native-sdlc (Open Design Doc & Diagrams)',
        },
        description: {
          zh: '面向 SDLC 的 AI Native 研发协作体系建设完整方案、度量拆解与配套架构图。',
          en: 'Full design document, coverage metrics model, and architecture diagrams for AI-native SDLC collaboration.',
        },
        url: 'https://github.com/vegetablechicken233/ai-native-sdlc',
        meta: { zh: 'GitHub 仓库', en: 'GitHub Repo' },
      },
      {
        title: {
          zh: '跨昼夜任务 Harness 实践',
          en: 'Overnight Task Harness in Practice',
        },
        description: {
          zh: '围绕长程、不可逆交付任务的确定性运行时、提案确认与回放实践分享。',
          en: 'Field notes on deterministic runtimes, gated proposals, and replay for multi-day delivery tasks.',
        },
        url: 'https://mp.weixin.qq.com/s/GsVimos8OtvgzbIdm4ppow',
        meta: { zh: '外部公开文章', en: 'External Essay' },
      },
      {
        title: {
          zh: '弹性算力调度 Agent 实践',
          en: 'Elastic Compute Scheduling Agent in Practice',
        },
        description: {
          zh: '弹性算力调度场景下的 Agent 工程化落地与控制边界记录。',
          en: 'Engineering notes on building and constraining an agent for elastic compute scheduling.',
        },
        url: 'https://mp.weixin.qq.com/s/BeN6Oql2l9CWH57R5fsSFQ',
        meta: { zh: '外部公开文章', en: 'External Essay' },
      },
    ] satisfies PublicLinkItem[],
  },
}
