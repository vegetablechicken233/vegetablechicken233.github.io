export interface ParsedMarkdown {
  data: Record<string, unknown>
  body: string
}

function stripQuotes(value: string): string {
  const trimmed = value.trim()
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1)
  }
  return trimmed
}

function parseScalar(raw: string): unknown {
  const trimmed = raw.trim()
  if (trimmed === '' || trimmed === 'null' || trimmed === '~') return ''
  if (trimmed === 'true') return true
  if (trimmed === 'false') return false
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed)
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    const inner = trimmed.slice(1, -1).trim()
    if (!inner) return []
    return inner
      .split(',')
      .map((item) => stripQuotes(item))
      .filter(Boolean)
  }
  return stripQuotes(trimmed)
}

/**
 * Lightweight browser-safe YAML frontmatter parser.
 * Supports string, quoted string, number, boolean, inline arrays `[a, b]`,
 * and multiline `- item` arrays without Node Buffer dependencies.
 */
export function parseFrontmatter(rawMarkdown: string): ParsedMarkdown {
  const normalized = rawMarkdown.replace(/\r\n/g, '\n')
  if (!normalized.startsWith('---\n')) {
    return { data: {}, body: normalized.trim() }
  }

  const endMarkerIndex = normalized.indexOf('\n---', 4)
  if (endMarkerIndex === -1) {
    return { data: {}, body: normalized.trim() }
  }

  const frontmatterBlock = normalized.slice(4, endMarkerIndex)
  const body = normalized.slice(endMarkerIndex + 4).replace(/^\n+/, '').trim()

  const data: Record<string, unknown> = {}
  const lines = frontmatterBlock.split('\n')
  let activeArrayKey: string | null = null

  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith('#')) {
      continue
    }

    const listMatch = line.match(/^\s*-\s+(.*)$/)
    if (listMatch && activeArrayKey) {
      const existing = data[activeArrayKey]
      if (Array.isArray(existing)) {
        existing.push(stripQuotes(listMatch[1]))
      }
      continue
    }

    const keyMatch = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/)
    if (keyMatch) {
      const [, key, rawVal] = keyMatch
      if (rawVal.trim() === '') {
        data[key] = []
        activeArrayKey = key
      } else {
        data[key] = parseScalar(rawVal)
        activeArrayKey = null
      }
    }
  }

  return { data, body }
}

export function asString(value: unknown, fallback = ''): string {
  if (typeof value === 'string') return value.trim() || fallback
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  return fallback
}

export function asNumber(value: unknown, fallback = 999): number {
  if (typeof value === 'number' && !Number.isNaN(value)) return value
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    if (!Number.isNaN(parsed)) return parsed
  }
  return fallback
}

export function asBoolean(value: unknown, fallback = false): boolean {
  if (typeof value === 'boolean') return value
  if (typeof value === 'string') {
    if (value.toLowerCase() === 'true') return true
    if (value.toLowerCase() === 'false') return false
  }
  return fallback
}

export function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => asString(item)).filter(Boolean)
  }
  if (typeof value === 'string' && value.trim()) {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
  }
  return []
}
