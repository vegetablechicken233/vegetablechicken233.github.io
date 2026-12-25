import type { Locale } from '@content/profile'

export const UI_COPY = {
  zh: {
    nav: {
      hero: '概览',
      methodology: 'AI 方法论',
      projects: '代表项目',
      capabilities: '工程能力',
      contact: '联系',
      commandHint: '搜索',
      switchToLight: '切换浅色阅读模式',
      switchToDark: '切换深色阅读模式',
      switchLang: '切换至英文',
    },
    hero: {
      cmdkTip: '按 ⌘K 检索全站文章与项目',
      feedbackLoopLabel: '失败样本回流防回归闭环',
      openLoopLabel: '开环执行 · 无自动回归护栏',
    },
    methodology: {
      eyebrow: '01 · AI 工程方法论',
      title: '把概率推理收束为可验证的工程闭环',
      subtitle:
        '点击四个工程阶段查看核心原则、反模式对比与对应产物；下方专栏收录深度方法论长文。',
      principleLabel: '核心原则',
      antiPatternLabel: '常见反模式',
      practiceLabel: '工程做法',
      deliverablesLabel: '阶段确定性产物',
      articlesHeading: '方法论深度专栏',
      articlesSubheading: '源自 content/methodology/*.{zh,en}.md · 新增文件自动收录',
      readArticle: '阅读全文',
      updatedPrefix: '更新于',
      tocTitle: '本文目录',
      sourceLabel: '源文件',
      categories: {
        all: '全部文章',
        harness: 'Harness 底座',
        orchestration: '多 Agent 编排',
        evaluation: '防回归评测',
      },
    },
    projects: {
      eyebrow: '02 · 代表项目与开源实践',
      title: '以代码与系统本身为核心的作品目录',
      subtitle:
        '支持填入真实项目截图，未填时自动渲染对应类型的软件与架构微缩预览；点击任意条目滑出全案。',
      viewList: '列表',
      viewCards: '卡片',
      featuredBadge: '代表作',
      viewDetails: '查看全案',
      inspectHint: '点击展开背景、架构与代码示例',
      openRepo: '访问代码仓库',
      openDemo: '在线预览',
      techStackTitle: '核心技术栈',
      sourceLabel: '项目源文件',
      categories: {
        all: '全部',
        'ai-agent': 'AI Agent',
        'engineering-tools': '工程工具',
        'open-source': '开源库',
      },
    },
    capabilities: {
      eyebrow: '03 · 工程能力与实践背书',
      title: '能力维度 × 方法论 × 落地项目证据闭环',
      subtitle:
        '每项工程能力均对应真实方法论沉淀与代码项目；点击右侧关联条目可直接展开全文或项目全案。',
      highlightsLabel: '关键工程实践',
      evidenceArticles: '关联方法论文章',
      evidenceProjects: '关联代表项目',
      stackLabel: '对应技术栈',
    },
    command: {
      placeholder: '搜索 AI 方法论文章、项目案例、或切换语言与主题...',
      empty: '未找到匹配内容，试试换个关键词。',
      groups: {
        navigation: '页面导航',
        methodology: 'AI 方法论文章',
        projects: '代表项目与开源库',
        actions: '快捷操作',
      },
      actions: {
        toggleLang: '切换中英双语（ZH / EN）',
        toggleTheme: '切换浅色 / 深色模式',
        copyEmail: '复制联系邮箱',
        openGithub: '访问 GitHub 主页',
      },
      footerNav: '↑↓ 选择 · ↵ 打开 · ESC 关闭',
    },
    footer: {
      builtWith: 'React 19 · Tailwind v4 · Motion · 内容与代码彻底解耦',
      editHint: '编辑 content/profile.ts 与 Markdown 文件即可更新全站双语内容',
      backToTop: '返回顶部',
    },
  },
  en: {
    nav: {
      hero: 'Overview',
      methodology: 'Methodology',
      projects: 'Projects',
      capabilities: 'Capabilities',
      contact: 'Contact',
      commandHint: 'Search',
      switchToLight: 'Switch to light mode',
      switchToDark: 'Switch to dark mode',
      switchLang: 'Switch to Chinese',
    },
    hero: {
      cmdkTip: 'Press ⌘K to search essays & projects',
      feedbackLoopLabel: 'Closed feedback loop · Failures become permanent guards',
      openLoopLabel: 'Open-loop execution · No automated regression guard',
    },
    methodology: {
      eyebrow: '01 · AI ENGINEERING METHODOLOGY',
      title: 'Turning Probabilistic Models into Verifiable Engineering Loops',
      subtitle:
        'Select any stage below to inspect its core principle, anti-pattern vs. engineering practice, and deliverables. Deep-dive essays live below.',
      principleLabel: 'Core Principle',
      antiPatternLabel: 'Common Anti-Pattern',
      practiceLabel: 'Engineering Practice',
      deliverablesLabel: 'Deterministic Deliverables',
      articlesHeading: 'Long-Form Methodology Essays',
      articlesSubheading: 'Auto-loaded from content/methodology/*.{zh,en}.md — drop files to publish',
      readArticle: 'Read Essay',
      updatedPrefix: 'Updated',
      tocTitle: 'On This Page',
      sourceLabel: 'Source',
      categories: {
        all: 'All Essays',
        harness: 'Agent Harness',
        orchestration: 'Multi-Agent',
        evaluation: 'Eval & Quality',
      },
    },
    projects: {
      eyebrow: '02 · SELECTED PROJECTS & OPEN SOURCE',
      title: 'Software & Systems First',
      subtitle:
        'Supports real screenshots via frontmatter `coverImage`, or auto-renders domain-authentic code, CLI, and pipeline previews. Select any entry for the full case study.',
      viewList: 'List',
      viewCards: 'Cards',
      featuredBadge: 'Flagship',
      viewDetails: 'Case Study',
      inspectHint: 'Click to inspect architecture & code',
      openRepo: 'Open Repository',
      openDemo: 'Live Preview',
      techStackTitle: 'Core Tech Stack',
      sourceLabel: 'Project source',
      categories: {
        all: 'All',
        'ai-agent': 'AI Agent',
        'engineering-tools': 'Tools',
        'open-source': 'Open Source',
      },
    },
    capabilities: {
      eyebrow: '03 · CAPABILITIES & PROOF',
      title: 'Capabilities Grounded in Methodology & Shipped Code',
      subtitle:
        'Every capability links directly to the essays and systems that prove it. Click any linked item to open its full essay or case study.',
      highlightsLabel: 'Key Engineering Practices',
      evidenceArticles: 'Related Essays',
      evidenceProjects: 'Related Projects',
      stackLabel: 'Relevant Stack',
    },
    command: {
      placeholder: 'Search methodology essays, projects, or toggle preferences...',
      empty: 'No matching results. Try another keyword.',
      groups: {
        navigation: 'Sections',
        methodology: 'Methodology Essays',
        projects: 'Projects & Open Source',
        actions: 'Quick Actions',
      },
      actions: {
        toggleLang: 'Switch Language (ZH / EN)',
        toggleTheme: 'Toggle Light / Dark Theme',
        copyEmail: 'Copy Contact Email',
        openGithub: 'Open GitHub Profile',
      },
      footerNav: '↑↓ Select · ↵ Open · ESC Close',
    },
    footer: {
      builtWith: 'React 19 · Tailwind v4 · Motion · Content-Code Decoupled',
      editHint: 'Edit content/profile.ts and Markdown files to update bilingual content',
      backToTop: 'Back to top',
    },
  },
} as const

export function getCopy(locale: Locale) {
  return UI_COPY[locale]
}
