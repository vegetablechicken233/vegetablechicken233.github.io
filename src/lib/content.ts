import type { Locale } from '@content/profile'
import {
  asBoolean,
  asNumber,
  asString,
  asStringArray,
  parseFrontmatter,
} from '@/lib/frontmatter'

export type MethodologyCategory = 'all' | 'harness' | 'orchestration' | 'evaluation'
export type ProjectCategory = 'all' | 'ai-agent' | 'engineering-tools' | 'open-source'
export type ProjectPreviewType = 'pipeline' | 'code' | 'terminal' | 'eval'

export interface MarkdownHeading {
  id: string
  text: string
  level: 2 | 3
}

export interface MethodologyArticle {
  slug: string
  locale: Locale
  order: number
  title: string
  subtitle: string
  summary: string
  category: Exclude<MethodologyCategory, 'all'>
  tags: string[]
  readingTime: string
  featured: boolean
  updatedAt: string
  body: string
  headings: MarkdownHeading[]
  sourcePath: string
}

export interface ProjectItem {
  slug: string
  locale: Locale
  order: number
  title: string
  tagline: string
  category: Exclude<ProjectCategory, 'all'>
  featured: boolean
  highlightMetric: string
  techStack: string[]
  repoUrl: string
  demoUrl: string
  coverImage: string
  previewType: ProjectPreviewType
  status: string
  body: string
  headings: MarkdownHeading[]
  sourcePath: string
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
      const text = match[2].trim()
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

function normalizeMethodologyCategory(raw: string): Exclude<MethodologyCategory, 'all'> {
  if (raw === 'harness' || raw === 'orchestration' || raw === 'evaluation') {
    return raw
  }
  return 'harness'
}

function normalizeProjectCategory(raw: string): Exclude<ProjectCategory, 'all'> {
  if (raw === 'ai-agent' || raw === 'engineering-tools' || raw === 'open-source') {
    return raw
  }
  return 'ai-agent'
}

function normalizePreviewType(
  raw: string,
  category: Exclude<ProjectCategory, 'all'>,
  slug: string
): ProjectPreviewType {
  if (raw === 'pipeline' || raw === 'code' || raw === 'terminal' || raw === 'eval') {
    return raw
  }
  if (slug.includes('eval')) return 'eval'
  if (category === 'open-source') return 'code'
  if (category === 'engineering-tools') return 'terminal'
  return 'pipeline'
}

const rawMethodologyModules = import.meta.glob('../../content/methodology/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const rawProjectModules = import.meta.glob('../../content/projects/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

function buildMethodologyStore(): Map<string, Partial<Record<Locale, MethodologyArticle>>> {
  const store = new Map<string, Partial<Record<Locale, MethodologyArticle>>>()

  for (const [path, raw] of Object.entries(rawMethodologyModules)) {
    const { baseSlug, locale } = parseFilenameMeta(path)
    const { data, body } = parseFrontmatter(raw)
    const slug = asString(data.slug, baseSlug)

    const article: MethodologyArticle = {
      slug,
      locale,
      order: asNumber(data.order, 99),
      title: asString(data.title, slug),
      subtitle: asString(data.subtitle, ''),
      summary: asString(data.summary, body.slice(0, 140)),
      category: normalizeMethodologyCategory(asString(data.category, 'harness')),
      tags: asStringArray(data.tags),
      readingTime: asString(data.readingTime, '5 min'),
      featured: asBoolean(data.featured, false),
      updatedAt: asString(data.updatedAt, '2026-12-24'),
      body,
      headings: extractHeadings(body),
      sourcePath: path.replace(/^\.\.\/\.\.\//, ''),
    }

    const entry = store.get(slug) ?? {}
    entry[locale] = article
    store.set(slug, entry)
  }

  return store
}

function buildProjectStore(): Map<string, Partial<Record<Locale, ProjectItem>>> {
  const store = new Map<string, Partial<Record<Locale, ProjectItem>>>()

  for (const [path, raw] of Object.entries(rawProjectModules)) {
    const { baseSlug, locale } = parseFilenameMeta(path)
    const { data, body } = parseFrontmatter(raw)
    const slug = asString(data.slug, baseSlug)

    const category = normalizeProjectCategory(asString(data.category, 'ai-agent'))

    const project: ProjectItem = {
      slug,
      locale,
      order: asNumber(data.order, 99),
      title: asString(data.title, slug),
      tagline: asString(data.tagline, ''),
      category,
      featured: asBoolean(data.featured, false),
      highlightMetric: asString(data.highlightMetric, 'Production Ready'),
      techStack: asStringArray(data.techStack),
      repoUrl: asString(data.repoUrl, ''),
      demoUrl: asString(data.demoUrl, ''),
      coverImage: asString(data.coverImage, ''),
      previewType: normalizePreviewType(asString(data.previewType, ''), category, slug),
      status: asString(data.status, 'Active'),
      body,
      headings: extractHeadings(body),
      sourcePath: path.replace(/^\.\.\/\.\.\//, ''),
    }

    const entry = store.get(slug) ?? {}
    entry[locale] = project
    store.set(slug, entry)
  }

  return store
}

const methodologyStore = buildMethodologyStore()
const projectStore = buildProjectStore()

export function getMethodologyArticles(locale: Locale): MethodologyArticle[] {
  const fallbackLocale: Locale = locale === 'zh' ? 'en' : 'zh'
  const items: MethodologyArticle[] = []

  for (const entry of methodologyStore.values()) {
    const resolved = entry[locale] ?? entry[fallbackLocale]
    if (resolved) items.push(resolved)
  }

  return items.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug))
}

export function getProjects(locale: Locale): ProjectItem[] {
  const fallbackLocale: Locale = locale === 'zh' ? 'en' : 'zh'
  const items: ProjectItem[] = []

  for (const entry of projectStore.values()) {
    const resolved = entry[locale] ?? entry[fallbackLocale]
    if (resolved) items.push(resolved)
  }

  return items.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug))
}
