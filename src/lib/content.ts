import type { Locale } from '@content/profile'
import {
  asBoolean,
  asString,
  asStringArray,
  parseFrontmatter,
} from '@/lib/frontmatter'
import { stripInlineBadgeSyntax } from '@/lib/rich-markdown'

export type PostCategory = 'all' | 'systems' | 'methodology' | 'notes'
export type ConcretePostCategory = Exclude<PostCategory, 'all'>
export type CoverKind = 'diagram' | 'artwork'

export interface MarkdownHeading {
  id: string
  text: string
  level: 2 | 3
}

export interface ExternalReference {
  label: string
  url: string
}

export interface BlogPost {
  slug: string
  locale: Locale
  title: string
  subtitle: string
  summary: string
  date: string
  year: string
  category: ConcretePostCategory
  tags: string[]
  readingTime: string
  featured: boolean
  coverImage: string
  coverKind: CoverKind
  repoUrl: string
  externalLinks: ExternalReference[]
  body: string
  headings: MarkdownHeading[]
  sourcePath: string
}

const DEFAULT_COVERS: Record<string, { src: string; kind: CoverKind }> = {
  'ai-native-sdlc': {
    src: '/images/ai-native-sdlc/fig-05-product-architecture.jpg',
    kind: 'diagram',
  },
  'durable-agentic-runtime': {
    src: '/images/covers/durable-agentic-runtime.jpg',
    kind: 'artwork',
  },
  'near-lossless-context-compaction': {
    src: '/images/covers/near-lossless-context-compaction.jpg',
    kind: 'artwork',
  },
  'state-machine-agent-harness': {
    src: '/images/covers/state-machine-agent-harness.jpg',
    kind: 'artwork',
  },
  'harness-workflow-loop-multiagent': {
    src: '/images/covers/harness-workflow-loop-multiagent.jpg',
    kind: 'artwork',
  },
  'personal-ai-engineering-os': {
    src: '/images/covers/personal-ai-engineering-os.jpg',
    kind: 'artwork',
  },
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~()[\]{}.,!?:;'"/\\]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

function extractHeadings(markdownBody: string): MarkdownHeading[] {
  const headings: MarkdownHeading[] = []
  let inCodeBlock = false
  for (const line of markdownBody.split('\n')) {
    if (line.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock
      continue
    }
    if (inCodeBlock) continue
    const match = line.match(/^(#{2,3})\s+(.+)$/)
    if (match) {
      const level = match[1].length as 2 | 3
      const text = stripInlineBadgeSyntax(match[2].trim())
      headings.push({
        id: slugifyHeading(text),
        text,
        level,
      })
    }
  }
  return headings
}

function parseFilenameMeta(filePath: string): { baseSlug: string; locale: Locale } {
  const filename = filePath.split('/').pop() ?? ''
  const match = filename.match(/^(.+)\.(zh|en)\.md$/)
  if (match) {
    const cleanedSlug = match[1].replace(/^\d+-/, '')
    return { baseSlug: cleanedSlug, locale: match[2] as Locale }
  }
  const fallbackSlug = filename.replace(/\.md$/, '').replace(/^\d+-/, '')
  return { baseSlug: fallbackSlug || 'untitled', locale: 'zh' }
}

function normalizeCategory(raw: string): ConcretePostCategory {
  if (raw === 'systems' || raw === 'methodology' || raw === 'notes') {
    return raw
  }
  return 'notes'
}

function parseExternalLinks(raw: unknown): ExternalReference[] {
  return asStringArray(raw)
    .map((entry) => {
      const separatorIdx = entry.indexOf('|')
      if (separatorIdx === -1) return null
      const label = entry.slice(0, separatorIdx).trim()
      const url = entry.slice(separatorIdx + 1).trim()
      if (!label || !url) return null
      return { label, url }
    })
    .filter((item): item is ExternalReference => item !== null)
}

const rawPostModules = import.meta.glob('../../content/posts/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

function buildPostStore(): Map<string, Partial<Record<Locale, BlogPost>>> {
  const store = new Map<string, Partial<Record<Locale, BlogPost>>>()

  for (const [path, raw] of Object.entries(rawPostModules)) {
    const { baseSlug, locale } = parseFilenameMeta(path)
    const { data, body } = parseFrontmatter(raw)
    const slug = asString(data.slug, baseSlug)
    const date = asString(data.date, asString(data.updatedAt, '2026-12-30'))
    const year = date.slice(0, 4) || '2026'
    const defaultCover = DEFAULT_COVERS[slug]
    const explicitCover = asString(data.coverImage, '')
    const coverImage = explicitCover || defaultCover?.src || ''
    const coverKind: CoverKind =
      asString(data.coverKind, '') === 'diagram'
        ? 'diagram'
        : defaultCover?.kind ?? 'artwork'

    const post: BlogPost = {
      slug,
      locale,
      title: asString(data.title, slug),
      subtitle: asString(data.subtitle, ''),
      summary: asString(data.summary, body.slice(0, 140)),
      date,
      year,
      category: normalizeCategory(asString(data.category, 'notes')),
      tags: asStringArray(data.tags),
      readingTime: asString(data.readingTime, '10 min'),
      featured: asBoolean(data.featured, false),
      coverImage,
      coverKind,
      repoUrl: asString(data.repoUrl, ''),
      externalLinks: parseExternalLinks(data.externalLinks),
      body,
      headings: extractHeadings(body),
      sourcePath: path.replace(/^\.\.\/\.\.\//, ''),
    }

    const entry = store.get(slug) ?? {}
    entry[locale] = post
    store.set(slug, entry)
  }

  return store
}

const postStore = buildPostStore()

export function getPosts(locale: Locale): BlogPost[] {
  const fallbackLocale: Locale = locale === 'zh' ? 'en' : 'zh'
  const items: BlogPost[] = []

  for (const entry of postStore.values()) {
    const resolved = entry[locale] ?? entry[fallbackLocale]
    if (resolved) items.push(resolved)
  }

  return items.sort(
    (a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug)
  )
}

export function getPostBySlug(slug: string, locale: Locale): BlogPost | undefined {
  const entry = postStore.get(slug)
  if (!entry) return undefined
  const fallbackLocale: Locale = locale === 'zh' ? 'en' : 'zh'
  return entry[locale] ?? entry[fallbackLocale]
}

export function getAdjacentPosts(
  slug: string,
  locale: Locale
): { prev: BlogPost | null; next: BlogPost | null } {
  const posts = getPosts(locale)
  const index = posts.findIndex((p) => p.slug === slug)
  if (index === -1) return { prev: null, next: null }
  return {
    prev: index > 0 ? posts[index - 1] : null,
    next: index < posts.length - 1 ? posts[index + 1] : null,
  }
}

export function getAllTags(locale: Locale): { tag: string; count: number }[] {
  const posts = getPosts(locale)
  const counts = new Map<string, number>()
  for (const post of posts) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1)
    }
  }
  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
}

export function formatShortDate(date: string, locale: Locale): string {
  const parts = date.split('-')
  if (parts.length !== 3) return date
  const [, month, day] = parts
  if (locale === 'en') {
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ]
    const mIdx = Number(month) - 1
    return `${months[mIdx] ?? month} ${Number(day)}`
  }
  return `${month}-${day}`
}
