import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'
import fs from 'node:fs'

const SITE_URL = 'https://vegetablechicken233.github.io'

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function parseSimpleFrontmatter(raw: string): Record<string, string> {
  const normalized = raw.replace(/\r\n/g, '\n')
  if (!normalized.startsWith('---\n')) return {}
  const endIdx = normalized.indexOf('\n---', 4)
  if (endIdx === -1) return {}
  const block = normalized.slice(4, endIdx)
  const result: Record<string, string> = {}
  for (const line of block.split('\n')) {
    const match = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.+)$/)
    if (match) {
      const key = match[1]
      const val = match[2].trim().replace(/^["']|["']$/g, '')
      result[key] = val
    }
  }
  return result
}

function buildRssXml(postsDir: string): string {
  if (!fs.existsSync(postsDir)) return ''
  const files = fs
    .readdirSync(postsDir)
    .filter((f) => f.endsWith('.zh.md'))

  const items = files
    .map((file) => {
      const raw = fs.readFileSync(path.join(postsDir, file), 'utf-8')
      const fm = parseSimpleFrontmatter(raw)
      const slug = fm.slug || file.replace(/\.zh\.md$/, '')
      const title = fm.title || slug
      const summary = fm.summary || ''
      const date = fm.date || '2026-12-30'
      const category = fm.category || 'notes'
      const pubDate = new Date(`${date}T00:00:00+08:00`).toUTCString()
      return { slug, title, summary, date, category, pubDate }
    })
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))

  const latestDate = items[0]?.pubDate || new Date().toUTCString()

  const itemXml = items
    .map(
      (item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${SITE_URL}/posts/${encodeURIComponent(item.slug)}</link>
      <guid isPermaLink="true">${SITE_URL}/posts/${encodeURIComponent(item.slug)}</guid>
      <pubDate>${item.pubDate}</pubDate>
      <category>${escapeXml(item.category)}</category>
      <description>${escapeXml(item.summary)}</description>
    </item>`
    )
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Xiyu Liu</title>
    <link>${SITE_URL}</link>
    <description>软件工程师，记录 Agent 运行时、工程基础设施与研发协作相关的系统设计笔记与思考。</description>
    <language>zh-CN</language>
    <lastBuildDate>${latestDate}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${itemXml}
  </channel>
</rss>
`
}

function githubPagesAndRssPlugin(): Plugin {
  const postsDir = path.resolve(__dirname, 'content/posts')
  return {
    name: 'github-pages-404-and-rss',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url === '/rss.xml') {
          res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8')
          res.end(buildRssXml(postsDir))
          return
        }
        next()
      })
    },
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist')
      const indexHtml = path.join(distDir, 'index.html')
      const fallbackHtml = path.join(distDir, '404.html')
      if (fs.existsSync(indexHtml)) {
        fs.copyFileSync(indexHtml, fallbackHtml)
      }
      const rssXml = buildRssXml(postsDir)
      if (rssXml) {
        fs.writeFileSync(path.join(distDir, 'rss.xml'), rssXml, 'utf-8')
      }
    },
  }
}

export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss(), githubPagesAndRssPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@content': path.resolve(__dirname, './content'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          motion: ['motion'],
          markdown: ['react-markdown', 'remark-gfm', 'rehype-highlight', 'highlight.js'],
          radix: ['radix-ui', 'cmdk'],
        },
      },
    },
  },
})
