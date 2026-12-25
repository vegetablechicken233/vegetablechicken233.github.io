# 内容填写与上线速查指南

本仓库采用**代码与内容彻底解耦**的设计，定位为**面向 AI 工程方法论与软件系统的交互式技术专著（Interactive Technical Monograph）**。视觉遵循 90 / 8 / 2 克制配色（默认暖石膏白 `#F5F4F0` × 瓷白 `#FCFBF8` × 深石墨 `#18191C` × 陶土铜橙 `#CC4E2A` 点缀，支持一键切换深色阅读模式与中英双语）。

所有个人资料、首屏方法论对比模型、文章、项目案例与能力证据关系都集中在 `content/` 目录。后续增删改内容**无需修改任何 TSX 代码**，保存后自动同步到页面与 `⌘K` 全站检索。

---

## 1. 改个人资料、首屏推演对比与能力证据闭环

编辑 [`content/profile.ts`](./content/profile.ts)：

| 字段路径 | 控制内容 | 替换建议 |
|---|---|---|
| `name` / `handle` / `email` / `githubUrl` | 顶栏署名、页脚联系邮箱、GitHub 链接 | 把 `email` 里的占位地址换成你的真实联系邮箱 |
| `hero.*` & `hero.comparison` | 首屏双阶标题、个人介绍与右侧「传统 Prompt 盲跑 vs 可验证 Harness 闭环」对比推演卡 | 可直接改写 `comparison.modes` 的步骤和对比指标，换成你自己的核心工程理念 |
| `methodologyLoop` | AI 方法论四步水平流图的节点、常见反模式 vs 工程做法、确定性产物 | 固定 4 步结构，点击任意步骤联动下方对比面板 |
| `metrics` | 能力区顶部的 4 项关键量化数字（`NumberTicker`） | 修改 `value`、`decimalPlaces`、`suffix` 与双语说明 |
| `capabilities` | 4 个工程能力维度与关联证据 | 在 `relatedArticleSlugs` / `relatedProjectSlugs` 填入文章与项目 `slug`，页面会自动生成可点击跳转卡片 |

---

## 2. 新增或修改 AI 方法论文章

目录：`content/methodology/`

Vite `import.meta.glob` 会自动扫描并收录所有 `*.zh.md` 与 `*.en.md`。新建一对同名文件（例如 `04-my-essay.zh.md` 与 `04-my-essay.en.md`），头部写好 YAML frontmatter 即可自动上线：

```markdown
---
slug: my-essay
order: 4
title: 文章中文标题
subtitle: 一句话副标题，会显示在阅读弹窗顶部和 ⌘K 副文本
summary: 专栏卡片上展示的 2–3 行核心论点摘要。
category: harness        # 可选值：harness | orchestration | evaluation
tags: [Agent, Eval, Go]
readingTime: 6 min
featured: true
updatedAt: 2026-12-25
---

## 正文一级小节（自动生成右侧目录）

支持标准 GFM 表格、引用块、列表与代码语法高亮。
```

**单语言兜底**：若暂时只写了 `.zh.md`，切换到英文模式时会自动兜底展示中文内容，不会报错或空白。

---

## 3. 新增或修改项目案例（支持真实截图或自动软件微缩预览）

目录：`content/projects/`

新建 `05-my-project.zh.md` 与 `05-my-project.en.md` 即可自动收录到项目 `列表 / 卡片` 双视图与 `⌘K` 检索：

```markdown
---
slug: my-project
order: 5
title: Project Name
tagline: 一句话讲清这个项目解决的核心痛点
category: ai-agent       # 可选值：ai-agent | engineering-tools | open-source
featured: true
highlightMetric: 10× Faster
techStack: [Go, TypeScript, Docker]
repoUrl: https://github.com/vegetablechicken233/your-repo
demoUrl: ""              # 留空时不显示「在线预览」按钮
coverImage: ""           # 填入真实项目截图路径（如 /images/demo.png）将直接高清展示；留空则自动渲染软件微缩预览
previewType: pipeline    # 留空 coverImage 时生效：pipeline | code | terminal | eval
status: Open Source
---

## 背景与痛点
...
```

### 放入真实项目截图或架构图

1. 将真实产品截图或架构图放入 `public/images/`（推荐 16:9 横图，单张 500KB 以内）。
2. 在对应项目 Markdown 的 frontmatter 中将 `coverImage: ""` 改为 `coverImage: /images/你的截图.png`，页面与项目抽屉会自动切换为高清实图展示。

---

## 4. 本地开发、校验与预览

```bash
# 安装依赖
pnpm install

# 启动本地热更新开发服务器
pnpm dev

# 类型检查 + 生产构建（自动生成 dist/404.html）
pnpm typecheck && pnpm build

# 本地预览生产构建产物
pnpm preview
```

---

## 5. 推送到 GitHub Pages 上线

仓库已内置 `.github/workflows/deploy.yml` 官方 Pages 部署流水线与 `base: '/'` 根路径配置：

1. 在 GitHub 账号 `vegetablechicken233` 下创建公开仓库 **`vegetablechicken233.github.io`**。
2. 在仓库 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions**。
3. 在本机关联远端并推送 `main` 分支：

```bash
git remote add origin https://github.com/vegetablechicken233/vegetablechicken233.github.io.git
git push -u origin main
```

4. 等待 Actions 里的 `Deploy to GitHub Pages` 变绿后，即可访问 `https://vegetablechicken233.github.io`。
