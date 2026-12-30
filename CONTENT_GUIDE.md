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

---

## 2. 维护站点简介与关于页

编辑 [`content/profile.ts`](./content/profile.ts)：

| 字段路径 | 控制内容 |
| --- | --- |
| `name` / `handle` / `githubUrl` / `siteUrl` | 顶栏站点名、页脚与链接 |
| `intro` | 首页顶部 2–3 句简短介绍（中/英） |
| `about.paragraphs` | 关于页个人简介段落（中/英） |
| `about.focusAreas` | 关于页关注的技术方向列表（中/英） |
| `about.publicLinks` | 关于页公开仓库与外部发表文章列表 |

---

## 3. 校验与构建

```bash
# 类型检查 + 生产构建（自动生成 dist/404.html 与 dist/rss.xml）
pnpm typecheck && pnpm build

# 本地预览生产产物
pnpm preview
```
