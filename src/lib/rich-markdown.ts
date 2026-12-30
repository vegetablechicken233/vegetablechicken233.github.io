import type { SemanticTone } from '@/lib/tones'
import { normalizeTone } from '@/lib/tones'

export type ContainerType =
  | 'callout'
  | 'compare'
  | 'card-grid'
  | 'steps'
  | 'details'
  | 'layers'
  | 'tabs'
  | 'fact-strip'
  | 'stepper'
  | 'columns'
  | 'quote'
  | 'checklist'
  | 'code-group'

const KNOWN_CONTAINERS = new Set<string>([
  'callout',
  'compare',
  'card-grid',
  'steps',
  'details',
  'layers',
  'tabs',
  'fact-strip',
  'stepper',
  'columns',
  'quote',
  'checklist',
  'code-group',
])

export type AttrMap = Record<string, string>

export interface RichMarkdownSegment {
  kind: 'markdown'
  content: string
}

export interface RichContainerSegment {
  kind: 'container'
  type: ContainerType
  attrs: AttrMap
  body: string
}

export type RichSegment = RichMarkdownSegment | RichContainerSegment

export interface ChildBlock {
  type: string
  attrs: AttrMap
  body: string
}

export interface FactStripItem {
  key: string
  description: string
}

export type ChecklistStatus = 'pass' | 'fail' | 'warn' | 'info'

export interface ChecklistItem {
  status: ChecklistStatus
  title: string
  description: string
}

export interface CodeGroupItem {
  language: string
  title: string
  code: string
}

export interface StateBoardEntry {
  label: string
  rawValue: string
}

/**
 * Parse `{key="value" key2=2 flag=true bareFlag}` attribute strings deterministically.
 */
export function parseAttrString(raw?: string): AttrMap {
  const attrs: AttrMap = {}
  if (!raw) return attrs

  const input = raw.trim()
  let i = 0
  const len = input.length

  while (i < len) {
    while (i < len && /[\s,]/.test(input[i])) i++
    if (i >= len) break

    const keyStart = i
    while (i < len && /[A-Za-z0-9_-]/.test(input[i])) i++
    const key = input.slice(keyStart, i)
    if (!key) {
      i++
      continue
    }

    while (i < len && input[i] === ' ') i++
    if (i >= len || input[i] !== '=') {
      attrs[key] = 'true'
      continue
    }

    i++ // skip '='
    while (i < len && input[i] === ' ') i++
    if (i >= len) {
      attrs[key] = ''
      break
    }

    const quote = input[i]
    if (quote === '"' || quote === "'") {
      i++
      let val = ''
      while (i < len && input[i] !== quote) {
        if (input[i] === '\\' && i + 1 < len) {
          i++
          val += input[i]
        } else {
          val += input[i]
        }
        i++
      }
      if (i < len && input[i] === quote) i++
      attrs[key] = val
    } else {
      const valStart = i
      while (i < len && !/[\s,]/.test(input[i])) i++
      attrs[key] = input.slice(valStart, i)
    }
  }

  return attrs
}

interface FenceState {
  char: '`' | '~'
  length: number
}

function updateFenceState(line: string, current: FenceState | null): FenceState | null {
  const trimmed = line.trimStart()
  if (!current) {
    const openMatch = trimmed.match(/^(`{3,}|~{3,})(.*)$/)
    if (openMatch) {
      const fence = openMatch[1]
      const char = fence[0] as '`' | '~'
      // Backtick info strings cannot contain backticks (CommonMark spec)
      if (char === '`' && openMatch[2].includes('`')) {
        return null
      }
      return { char, length: fence.length }
    }
    return null
  }

  const closeRegex = new RegExp(`^${current.char}{${current.length},}\\s*$`)
  if (closeRegex.test(trimmed)) {
    return null
  }
  return current
}

function parseDirectiveLine(
  trimmedLine: string,
  prefix: ':::' | '::'
): { name: string; attrsRaw: string } | null {
  if (!trimmedLine.startsWith(prefix)) return null
  // Prevent `:::` from matching `::`
  if (prefix === '::' && trimmedLine.startsWith(':::')) return null

  const rest = trimmedLine.slice(prefix.length)
  const nameMatch = rest.match(/^([a-zA-Z0-9_-]+)/)
  if (!nameMatch) return null
  const name = nameMatch[1]
  const afterName = rest.slice(name.length)

  if (afterName.trim() === '') {
    return { name, attrsRaw: '' }
  }

  const trimmedAfter = afterName.trimStart()
  if (!trimmedAfter.startsWith('{')) return null

  // Scan quote-aware to find the matching closing `}`
  let quote: '"' | "'" | null = null
  let braceDepth = 0
  let closeIdx = -1

  for (let i = 0; i < trimmedAfter.length; i++) {
    const ch = trimmedAfter[i]
    if (quote) {
      if (ch === '\\' && i + 1 < trimmedAfter.length) {
        i++
        continue
      }
      if (ch === quote) quote = null
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      continue
    }
    if (ch === '{') braceDepth++
    else if (ch === '}') {
      braceDepth--
      if (braceDepth === 0) {
        closeIdx = i
        break
      }
    }
  }

  if (closeIdx === -1) return null
  if (trimmedAfter.slice(closeIdx + 1).trim() !== '') return null

  return {
    name,
    attrsRaw: trimmedAfter.slice(1, closeIdx),
  }
}

const CONTAINER_CLOSE_RE = /^:::\s*$/

/**
 * Deterministic top-level block parser.
 * - Strictly skips fenced code blocks (``` or ~~~) so `:::` inside code samples is never parsed.
 * - Supports nested `:::container` inside outer containers by tracking depth.
 * - Gracefully degrades unclosed containers back into raw markdown.
 */
export function parseRichBlocks(markdown: string): RichSegment[] {
  const normalized = markdown.replace(/\r\n/g, '\n')
  const lines = normalized.split('\n')

  const segments: RichSegment[] = []
  let mdBuffer: string[] = []
  let fence: FenceState | null = null

  const flushMd = () => {
    const joined = mdBuffer.join('\n')
    if (joined.trim().length > 0) {
      segments.push({ kind: 'markdown', content: joined })
    }
    mdBuffer = []
  }

  let i = 0
  while (i < lines.length) {
    const line = lines[i]

    if (fence) {
      fence = updateFenceState(line, fence)
      mdBuffer.push(line)
      i++
      continue
    }

    const nextFence = updateFenceState(line, null)
    if (nextFence) {
      fence = nextFence
      mdBuffer.push(line)
      i++
      continue
    }

    const openParsed = parseDirectiveLine(line.trim(), ':::')
    if (openParsed && KNOWN_CONTAINERS.has(openParsed.name)) {
      const containerType = openParsed.name as ContainerType
      const attrs = parseAttrString(openParsed.attrsRaw)

      // Scan forward for matching closing `:::` respecting nested containers & code fences
      const bodyLines: string[] = []
      let depth = 1
      let innerFence: FenceState | null = null
      let j = i + 1
      let closed = false

      while (j < lines.length) {
        const innerLine = lines[j]
        if (innerFence) {
          innerFence = updateFenceState(innerLine, innerFence)
          bodyLines.push(innerLine)
          j++
          continue
        }

        const enteredFence = updateFenceState(innerLine, null)
        if (enteredFence) {
          innerFence = enteredFence
          bodyLines.push(innerLine)
          j++
          continue
        }

        const trimmedInner = innerLine.trim()
        const nestedOpen = parseDirectiveLine(trimmedInner, ':::')
        if (nestedOpen && KNOWN_CONTAINERS.has(nestedOpen.name)) {
          depth++
          bodyLines.push(innerLine)
          j++
          continue
        }

        if (CONTAINER_CLOSE_RE.test(trimmedInner)) {
          depth--
          if (depth === 0) {
            closed = true
            j++
            break
          }
          bodyLines.push(innerLine)
          j++
          continue
        }

        bodyLines.push(innerLine)
        j++
      }

      if (closed) {
        flushMd()
        segments.push({
          kind: 'container',
          type: containerType,
          attrs,
          body: bodyLines.join('\n').trim(),
        })
        i = j
        continue
      }
      // Unclosed container: fall through as plain markdown
    }

    mdBuffer.push(line)
    i++
  }

  flushMd()
  return segments
}

/**
 * Splits a container body into `::child{attrs}` sections while skipping code fences
 * and nested `:::subcontainer` blocks.
 */
export function splitChildBlocks(body: string): {
  preamble: string
  children: ChildBlock[]
} {
  const lines = body.replace(/\r\n/g, '\n').split('\n')
  const preambleLines: string[] = []
  const children: ChildBlock[] = []

  let currentChild: { type: string; attrs: AttrMap; lines: string[] } | null = null
  let fence: FenceState | null = null
  let nestedDepth = 0

  for (const line of lines) {
    if (fence) {
      fence = updateFenceState(line, fence)
      if (currentChild) currentChild.lines.push(line)
      else preambleLines.push(line)
      continue
    }

    const enteredFence = updateFenceState(line, null)
    if (enteredFence) {
      fence = enteredFence
      if (currentChild) currentChild.lines.push(line)
      else preambleLines.push(line)
      continue
    }

    const trimmed = line.trim()
    const nestedOpen = parseDirectiveLine(trimmed, ':::')
    if (nestedOpen && KNOWN_CONTAINERS.has(nestedOpen.name)) {
      nestedDepth++
      if (currentChild) currentChild.lines.push(line)
      else preambleLines.push(line)
      continue
    }
    if (nestedDepth > 0 && CONTAINER_CLOSE_RE.test(trimmed)) {
      nestedDepth--
      if (currentChild) currentChild.lines.push(line)
      else preambleLines.push(line)
      continue
    }

    if (nestedDepth === 0) {
      const childParsed = parseDirectiveLine(trimmed, '::')
      if (childParsed) {
        if (currentChild) {
          children.push({
            type: currentChild.type,
            attrs: currentChild.attrs,
            body: currentChild.lines.join('\n').trim(),
          })
        }
        currentChild = {
          type: childParsed.name,
          attrs: parseAttrString(childParsed.attrsRaw),
          lines: [],
        }
        continue
      }
    }

    if (currentChild) currentChild.lines.push(line)
    else preambleLines.push(line)
  }

  if (currentChild) {
    children.push({
      type: currentChild.type,
      attrs: currentChild.attrs,
      body: currentChild.lines.join('\n').trim(),
    })
  }

  return {
    preamble: preambleLines.join('\n').trim(),
    children,
  }
}

/**
 * Parses `:::fact-strip` lines: `- KEY_VALUE | 1-line description`
 */
export function parseFactStripItems(body: string): FactStripItem[] {
  const items: FactStripItem[] = []
  for (const rawLine of body.split('\n')) {
    const line = rawLine.trim()
    if (!line) continue
    const stripped = line.replace(/^[-*]\s+/, '')
    const sepIdx = stripped.indexOf('|')
    if (sepIdx === -1) {
      items.push({ key: stripped, description: '' })
    } else {
      items.push({
        key: stripped.slice(0, sepIdx).trim(),
        description: stripped.slice(sepIdx + 1).trim(),
      })
    }
  }
  return items
}

/**
 * Parses `:::checklist` lines: `- [pass|fail|warn|info] Title | Description`
 */
export function parseChecklistItems(body: string): ChecklistItem[] {
  const items: ChecklistItem[] = []
  for (const rawLine of body.split('\n')) {
    const line = rawLine.trim()
    if (!line) continue
    const match = line.match(/^[-*]\s+\[(pass|fail|warn|info|x|\s)\]\s*(.+)$/i)
    let status: ChecklistStatus = 'info'
    let rest = line.replace(/^[-*]\s+/, '')

    if (match) {
      const token = match[1].toLowerCase()
      if (token === 'pass' || token === 'x') status = 'pass'
      else if (token === 'fail') status = 'fail'
      else if (token === 'warn') status = 'warn'
      else status = 'info'
      rest = match[2].trim()
    }

    const sepIdx = rest.indexOf('|')
    if (sepIdx === -1) {
      items.push({ status, title: rest, description: '' })
    } else {
      items.push({
        status,
        title: rest.slice(0, sepIdx).trim(),
        description: rest.slice(sepIdx + 1).trim(),
      })
    }
  }
  return items
}

/**
 * Extracts fenced code blocks from `:::code-group` body.
 * Supports ```ts title="Before" or ```java label="Controller" or plain ```ts
 */
export function parseCodeGroupItems(body: string): CodeGroupItem[] {
  const lines = body.replace(/\r\n/g, '\n').split('\n')
  const items: CodeGroupItem[] = []
  let active: {
    fenceChar: '`' | '~'
    fenceLen: number
    language: string
    title: string
    lines: string[]
  } | null = null

  for (const line of lines) {
    const trimmed = line.trimStart()
    if (!active) {
      const openMatch = trimmed.match(/^(`{3,}|~{3,})\s*([^\s`~]*)(.*)$/)
      if (openMatch) {
        const fence = openMatch[1]
        const language = (openMatch[2] || 'text').trim()
        const meta = (openMatch[3] || '').trim()
        let title = ''
        const titleAttr = meta.match(/(?:title|label)\s*=\s*(?:"([^"]+)"|'([^']+)'|(\S+))/)
        if (titleAttr) {
          title = titleAttr[1] ?? titleAttr[2] ?? titleAttr[3] ?? ''
        } else if (meta.length > 0) {
          title = meta.replace(/^["']|["']$/g, '')
        }
        active = {
          fenceChar: fence[0] as '`' | '~',
          fenceLen: fence.length,
          language,
          title: title || language,
          lines: [],
        }
      }
      continue
    }

    const closeRe = new RegExp(`^${active.fenceChar}{${active.fenceLen},}\\s*$`)
    if (closeRe.test(trimmed)) {
      items.push({
        language: active.language,
        title: active.title,
        code: active.lines.join('\n'),
      })
      active = null
      continue
    }

    active.lines.push(line)
  }

  return items
}

/**
 * Parses FlowStepper frame `state="项1: 值1 | 项2: 值2"` into structured key-value entries.
 */
export function parseStateBoardItems(raw?: string): StateBoardEntry[] {
  if (!raw) return []
  return raw
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const colonIdx = part.search(/[:：]/)
      if (colonIdx === -1) {
        return { label: '', rawValue: part }
      }
      return {
        label: part.slice(0, colonIdx).trim(),
        rawValue: part.slice(colonIdx + 1).trim(),
      }
    })
}

export function stripInlineBadgeSyntax(text: string): string {
  return text.replace(/:badge\[([^\]]+)\](?:\{[^}]*\})?/g, '$1')
}

/* ============================================================================
 * Remark plugin for inline `:badge[TEXT]{tone="neutral|signal|emerald|amber|rose"}`
 * Operates on MDAST `text` nodes ONLY — never touches inlineCode or fenced code.
 * ========================================================================== */
interface MdastNode {
  type: string
  value?: string
  children?: MdastNode[]
  data?: {
    hName?: string
    hProperties?: Record<string, string>
  }
}

const INLINE_BADGE_RE = /:badge\[([^\]]+)\](?:\{([^}]*)\})?/g

function transformInlineBadgesInNode(node: MdastNode): void {
  if (!node.children || node.children.length === 0) return

  const nextChildren: MdastNode[] = []

  for (const child of node.children) {
    if (child.type === 'inlineCode' || child.type === 'code') {
      nextChildren.push(child)
      continue
    }

    if (child.type === 'text' && typeof child.value === 'string' && child.value.includes(':badge[')) {
      const val = child.value
      INLINE_BADGE_RE.lastIndex = 0
      let lastIndex = 0
      let match: RegExpExecArray | null

      while ((match = INLINE_BADGE_RE.exec(val)) !== null) {
        if (match.index > lastIndex) {
          nextChildren.push({ type: 'text', value: val.slice(lastIndex, match.index) })
        }
        const badgeText = match[1].trim()
        const attrs = parseAttrString(match[2])
        const tone: SemanticTone = normalizeTone(attrs.tone, 'neutral')
        nextChildren.push({
          type: 'inlineBadge',
          data: {
            hName: 'inline-badge',
            hProperties: {
              'data-tone': tone,
            },
          },
          children: [{ type: 'text', value: badgeText }],
        })
        lastIndex = INLINE_BADGE_RE.lastIndex
      }

      if (lastIndex === 0) {
        nextChildren.push(child)
      } else if (lastIndex < val.length) {
        nextChildren.push({ type: 'text', value: val.slice(lastIndex) })
      }
      continue
    }

    transformInlineBadgesInNode(child)
    nextChildren.push(child)
  }

  node.children = nextChildren
}

export function remarkInlineBadges() {
  return (tree: MdastNode) => {
    transformInlineBadgesInNode(tree)
  }
}
