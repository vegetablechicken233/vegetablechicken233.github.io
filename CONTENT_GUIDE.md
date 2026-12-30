# 博客内容维护指南

本仓库采用**代码与内容解耦**的多页技术博客架构，支持中英双语、浅/深双主题、`⌘K` 全站检索、独立文章 URL（`/posts/:slug`）、归档/标签页（`/archive`）、关于页（`/about`）以及自动生成的静态 RSS（`/rss.xml`）。

---

## 1. 发布新文章

只需在 `content/posts/` 目录下新增同名的中英文 Markdown 文件即可，Vite 会在构建时自动发现并收录到首页、归档页、`⌘K` 搜索与 `dist/rss.xml`：

- `content/posts/<slug>.zh.md`
- `content/posts/<slug>.en.md`

### Frontmatter 格式

```markdown
---
slug: my-new-post
title: 文章标题
subtitle: 可选的一句话副标题
summary: 展示在首页列表和 RSS 中的 1–2 行平实摘要。
date: 2026-12-30
category: systems          # 可选值：systems（系统实践）| methodology（方法论）| notes（工程笔记）
tags: [Durable Runtime, Agent Harness]
readingTime: 10 min
featured: false
coverImage: "/images/covers/my-new-post.jpg"  # 可选：卡片封面图路径
repoUrl: ""                # 可选：对应公开代码仓库链接
externalLinks:             # 可选：延伸链接，格式为 "显示标题 | https://..."
  - "公开仓库：xxx | https://github.com/..."
---

## 第一节

正文内容，支持标准 GFM 表格、语法高亮代码块、本地图片与 `> [!NOTE]` / `> [!IMPORTANT]` 提示块。
```

### 配图规范

- 本地图片放进 `public/images/<slug>/` 目录，在 Markdown 中使用根路径引用，例如：
  ```markdown
  ![图 1 架构示意](/images/my-new-post/fig-01.jpg)

  *图 1 架构示意*
  ```
- 使用根路径 `/images/...` 可确保在 `/posts/<slug>` 子路径下直接刷新页面时图片正常加载。
- 站内 4 组中英双语高清矢量架构图位于 `public/images/diagrams/`，按语言分别引用 `.zh.svg` 与 `.en.svg`：
  - `/images/diagrams/durable-runtime-overview.{zh,en}.svg`
  - `/images/diagrams/state-machine-tool-defense.{zh,en}.svg`
  - `/images/diagrams/yef-compaction-invariant.{zh,en}.svg`
  - `/images/diagrams/production-agent-landscape.{zh,en}.svg`

---

## 2. 富渲染组件语法速查（15 种）

正文渲染器内置确定性容器解析器（`src/lib/rich-markdown.ts`）与 Remark 行内微标插件，严格跳过围栏代码块，所有交互文案随中英双语切换，语义色统一使用 `neutral | signal | emerald | amber | rose` 五档低饱和 Token：

| 组件 | 语法入口 | 子块 / 行格式 | 适用场景 |
| --- | --- | --- | --- |
| `Callout` | `:::callout{type="note\|thesis\|warning\|incident" title="..."}` | 标准 Markdown | 核心判断、边界提醒、事故复盘（向下兼容 `> [!NOTE]` / `> [!IMPORTANT]`） |
| `Compare` | `:::compare{verdict="..."}` | `::left{title="..." badge="..." tone="..."}` + `::right{...}` | 50/50 方案对照 + 底部结论条 |
| `CardGrid` | `:::card-grid{cols=2\|3}` | `::card{tag="..." title="..." tone="..."}` | 2/3 列结构化要点卡片网格 |
| `Steps` | `:::steps{variant="process\|timeline"}` | `::step{title="..." badge="..." tone="..."}` | 步骤流与演进时间轴 |
| `Details` | `:::details{title="..." kind="code\|proof\|case" open=false}` | 标准 Markdown / 代码块 | 折叠长代码、证明推导与详案 |
| `Mermaid` | ```` ```mermaid ```` 围栏代码块 | `flowchart` / `stateDiagram-v2` / `sequenceDiagram` | 主题自适应矢量图，点击进 Lightbox 放大 |
| `Layers` | `:::layers{direction="down\|up" scale="..."}` | `::layer{level="..." title="..." tone="..." highlight=true}` | 可点击聚焦单层的分层架构栈 |
| `Tabs` | `:::tabs` | `::tab{label="..."}` | 弹簧滑动多标签切换面板 |
| `FactStrip` | `:::fact-strip` | 每行 `- KEY_VALUE \| 1行说明` | 3–4 列数据手册风工程规格条 |
| `FlowStepper` | `:::stepper{title="..."}` | `::frame{label="..." state="键: 值 \| 键2: 值2"}` | 交互式状态机步进演练器 |
| `Badge` | 行内 `:badge[TEXT]{tone="..."}` | 无（行内） | 段落、列表与表格内 11px 等宽微标 |
| `Columns` | `:::columns{cols=2\|3 ratio="50/50\|60/40\|40/60"}` | `::col{title="..."}` | 多栏自由编排（窄屏单列） |
| `PullQuote` | `:::quote{label="..." cite="..."}` | 标准 Markdown | 杂志级大字号核心论断块 |
| `Checklist` | `:::checklist{title="..."}` | 每行 `- [pass\|fail\|warn\|info] 标题 \| 说明` | 工程检查项与准入条件清单 |
| `CodeGroup` | `:::code-group` | 多个 ```` ```lang title="..." ```` 围栏块 | 多代码块切换窗口 + 一键复制 |

注意事项：外层容器使用三个冒号 `:::` 开闭，内部子块使用两个冒号 `::`；含空格或特殊标点的属性值请使用双引号包裹；`:::details` 内避免放置 `##` / `###` 标题以免与侧边 TOC 冲突。

---

## 3. 维护站点简介与关于页

编辑 [`content/profile.ts`](./content/profile.ts)：

| 字段路径 | 控制内容 |
| --- | --- |
| `name` / `handle` / `githubUrl` / `siteUrl` | 顶栏站点名、页脚与链接 |
| `intro` | 首页顶部 2–3 句简短介绍（中/英） |
| `about.paragraphs` | 关于页个人简介段落（中/英） |
| `about.focusAreas` | 关于页关注的技术方向列表（中/英） |
| `about.publicLinks` | 关于页公开仓库与外部发表文章列表 |

---

## 4. 校验与构建

```bash
# 类型检查 + 生产构建（自动生成 dist/404.html 与 dist/rss.xml）
pnpm typecheck && pnpm build

# 本地预览生产产物
pnpm preview
```
