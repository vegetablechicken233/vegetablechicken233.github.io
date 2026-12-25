import type { Locale } from '@content/profile'
import {
  asBoolean,
  asNumber,
  asString,
  asStringArray,
  parseFrontmatter,
} from '@/lib/frontmatter'

export type MethodologyCategory = 'all' | 'harness' | 'orchestration' | 'evaluation'
export type ProjectCategory = 'all' | 'runtime' | 'flywheel' | 'context'
export type ProjectPreviewType = 'runtime' | 'flywheel' | 'compaction'

export interface MarkdownHeading {
  id: string
  text: string
  level: 2 | 3
}

export interface ProjectExternalLink {
  label: string
  url: string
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
  externalLinks: ProjectExternalLink[]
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
  if (raw === 'runtime' || raw === 'flywheel' || raw === 'context') {
    return raw
  }
  return 'runtime'
}

function normalizePreviewType(
  raw: string,
  category: Exclude<ProjectCategory, 'all'>
): ProjectPreviewType {
  if (raw === 'runtime' || raw === 'flywheel' || raw === 'compaction') {
    return raw
  }
  if (category === 'flywheel') return 'flywheel'
  if (category === 'context') return 'compaction'
  return 'runtime'
}

function parseExternalLinks(raw: unknown): ProjectExternalLink[] {
  return asStringArray(raw)
    .map((entry) => {
      const separatorIdx = entry.indexOf('|')
      if (separatorIdx === -1) return null
      const label = entry.slice(0, separatorIdx).trim()
      const url = entry.slice(separatorIdx + 1).trim()
      if (!label || !url) return null
      return { label, url }
    })
    .filter((item): item is ProjectExternalLink => item !== null)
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
      readingTime: asString(data.readingTime, '10 min'),
      featured: asBoolean(data.featured, false),
      updatedAt: asString(data.updatedAt, '2026-12-25'),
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

    const category = normalizeProjectCategory(asString(data.category, 'runtime'))

    const project: ProjectItem = {
      slug,
      locale,
      order: asNumber(data.order, 99),
      title: asString(data.title, slug),
      tagline: asString(data.tagline, ''),
      category,
      featured: asBoolean(data.featured, false),
      highlightMetric: asString(data.highlightMetric, 'Production Architecture'),
      techStack: asStringArray(data.techStack),
      repoUrl: asString(data.repoUrl, ''),
      demoUrl: asString(data.demoUrl, ''),
      externalLinks: parseExternalLinks(data.externalLinks),
      coverImage: asString(data.coverImage, ''),
      previewType: normalizePreviewType(asString(data.previewType, ''), category),
      status: asString(data.status, 'Production'),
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
