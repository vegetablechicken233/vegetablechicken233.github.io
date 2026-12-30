import React, { useMemo, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import type { Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import { Check, Copy, Maximize2 } from 'lucide-react'
import { slugifyHeading } from '@/lib/content'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getCopy } from '@/lib/i18n'
import {
  parseChecklistItems,
  parseCodeGroupItems,
  parseFactStripItems,
  parseRichBlocks,
  remarkInlineBadges,
  splitChildBlocks,
  type RichContainerSegment,
} from '@/lib/rich-markdown'
import { normalizeTone } from '@/lib/tones'
import { InlineBadge } from '@/components/rich/InlineBadge'
import { CalloutBlock } from '@/components/rich/CalloutBlock'
import { CompareBlock } from '@/components/rich/CompareBlock'
import { CardGridBlock } from '@/components/rich/CardGridBlock'
import { StepsBlock } from '@/components/rich/StepsBlock'
import { DetailsBlock } from '@/components/rich/DetailsBlock'
import { MermaidBlock } from '@/components/rich/MermaidBlock'
import { LayersBlock } from '@/components/rich/LayersBlock'
import { TabsBlock } from '@/components/rich/TabsBlock'
import { FactStripBlock } from '@/components/rich/FactStripBlock'
import { FlowStepperBlock } from '@/components/rich/FlowStepperBlock'
import { ColumnsBlock } from '@/components/rich/ColumnsBlock'
import { PullQuoteBlock } from '@/components/rich/PullQuoteBlock'
import { ChecklistBlock } from '@/components/rich/ChecklistBlock'
import { CodeGroupBlock } from '@/components/rich/CodeGroupBlock'

interface MarkdownRendererProps {
  content: string
  onImageClick?: (src: string, alt: string) => void
  nested?: boolean
  inline?: boolean
}

function getPlainText(children: React.ReactNode): string {
  if (typeof children === 'string' || typeof children === 'number') {
    return String(children)
  }
  if (Array.isArray(children)) {
    return children.map(getPlainText).join('')
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(children)) {
    return getPlainText(children.props.children)
  }
  return ''
}

function CodeBlock({
  children,
  onImageClick,
}: {
  children?: React.ReactNode
  onImageClick?: (src: string, alt: string) => void
}) {
  const { locale } = useAppPreferences()
  const copy = getCopy(locale)
  const [copied, setCopied] = useState(false)

  let language = ''
  let codeText = ''

  if (React.isValidElement<{ className?: string; children?: React.ReactNode }>(children)) {
    const cls = children.props.className ?? ''
    const match = cls.match(/language-([a-zA-Z0-9_-]+)/)
    if (match) language = match[1]
    codeText = getPlainText(children.props.children).replace(/\n$/, '')
  } else {
    codeText = getPlainText(children).replace(/\n$/, '')
  }

  if (language.toLowerCase() === 'mermaid') {
    return <MermaidBlock code={codeText} onImageClick={onImageClick} />
  }

  const handleCopy = () => {
    navigator.clipboard?.writeText(codeText).catch(() => {})
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="md-code-block">
      <div className="md-code-header">
        <div className="flex items-center gap-2.5">
          <span className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-white/15" />
            <span className="h-2 w-2 rounded-full bg-white/15" />
            <span className="h-2 w-2 rounded-full bg-white/15" />
          </span>
          <span className="tracking-wide">{language || 'text'}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-[#C8CBD4] transition-colors hover:bg-white/12 hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-[#66C4A2]" />
              <span>{copy.post.copiedCode}</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>{copy.post.copyCode}</span>
            </>
          )}
        </button>
      </div>
      <pre>{children}</pre>
    </div>
  )
}

function stripAlertMarker(children: React.ReactNode): {
  alertType: 'NOTE' | 'IMPORTANT' | 'WARNING' | 'CAUTION' | null
  cleaned: React.ReactNode
} {
  const rawText = getPlainText(children).trim()
  let alertType: 'NOTE' | 'IMPORTANT' | 'WARNING' | 'CAUTION' | null = null
  if (rawText.startsWith('[!NOTE]')) alertType = 'NOTE'
  else if (rawText.startsWith('[!IMPORTANT]')) alertType = 'IMPORTANT'
  else if (rawText.startsWith('[!WARNING]')) alertType = 'WARNING'
  else if (rawText.startsWith('[!CAUTION]')) alertType = 'CAUTION'

  if (!alertType) return { alertType: null, cleaned: children }

  const marker = `[!${alertType}]`
  let stripped = false

  const stripNode = (node: React.ReactNode): React.ReactNode => {
    if (stripped) return node
    if (typeof node === 'string') {
      const idx = node.indexOf(marker)
      if (idx !== -1) {
        stripped = true
        return (node.slice(0, idx) + node.slice(idx + marker.length)).replace(/^\s*\n?/, '')
      }
      return node
    }
    if (Array.isArray(node)) {
      return node.map((item, i) => (
        <React.Fragment key={i}>{stripNode(item)}</React.Fragment>
      ))
    }
    if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
      return React.cloneElement(node, {
        ...node.props,
        children: stripNode(node.props.children),
      })
    }
    return node
  }

  return { alertType, cleaned: stripNode(children) }
}

function isCaptionParagraph(children: React.ReactNode): boolean {
  const nodes = React.Children.toArray(children).filter(
    (n) => !(typeof n === 'string' && n.trim() === '')
  )
  if (nodes.length !== 1) return false
  const only = nodes[0]
  if (React.isValidElement<{ children?: React.ReactNode }>(only) && only.type === 'em') {
    const text = getPlainText(only.props.children).trim()
    return /^(图|表|Figure|Table)\s*\d/i.test(text)
  }
  return false
}

function extractStandaloneImage(children: React.ReactNode): { src: string; alt: string } | null {
  const nodes = React.Children.toArray(children).filter(
    (n) => !(typeof n === 'string' && n.trim() === '')
  )
  if (nodes.length !== 1) return null
  const only = nodes[0]
  if (React.isValidElement<{ src?: string; alt?: string }>(only) && typeof only.props?.src === 'string') {
    return { src: only.props.src, alt: only.props.alt ?? '' }
  }
  return null
}

type ExtendedComponents = Components & {
  'inline-badge'?: React.ComponentType<{
    'data-tone'?: string
    children?: React.ReactNode
  }>
}

function MarkdownFragment({
  content,
  onImageClick,
}: {
  content: string
  onImageClick?: (src: string, alt: string) => void
}) {
  const { locale } = useAppPreferences()
  const copy = getCopy(locale)

  const components: ExtendedComponents = {
    h2: ({ children, ...props }) => {
      const id = slugifyHeading(getPlainText(children))
      return (
        <h2 id={id} {...props}>
          {children}
        </h2>
      )
    },
    h3: ({ children, ...props }) => {
      const id = slugifyHeading(getPlainText(children))
      return (
        <h3 id={id} {...props}>
          {children}
        </h3>
      )
    },
    p: ({ children, ...props }) => {
      const standaloneImg = extractStandaloneImage(children)
      if (standaloneImg) {
        return (
          <figure className="md-figure group">
            <button
              type="button"
              onClick={() => onImageClick?.(standaloneImg.src, standaloneImg.alt)}
              title={copy.post.expandImage}
              className="relative block w-full cursor-zoom-in text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--signal)]"
            >
              {children}
              <span className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-md border border-black/10 bg-white/90 px-2 py-1 font-mono text-[10.5px] text-zinc-700 opacity-0 shadow-sm backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100">
                <Maximize2 className="h-3 w-3" />
                <span>{copy.post.expandImage}</span>
              </span>
            </button>
          </figure>
        )
      }
      if (isCaptionParagraph(children)) {
        return <p className="md-caption">{children}</p>
      }
      return <p {...props}>{children}</p>
    },
    img: ({ src, alt, ...props }) => (
      <img src={src} alt={alt ?? ''} {...props} />
    ),
    blockquote: ({ children, ...props }) => {
      const { alertType, cleaned } = stripAlertMarker(children)
      if (alertType) {
        const mappedType =
          alertType === 'IMPORTANT'
            ? 'thesis'
            : alertType === 'WARNING'
              ? 'warning'
              : alertType === 'CAUTION'
                ? 'incident'
                : 'note'
        return <CalloutBlock type={mappedType}>{cleaned}</CalloutBlock>
      }
      return <blockquote {...props}>{children}</blockquote>
    },
    pre: ({ children }) => (
      <CodeBlock onImageClick={onImageClick}>{children}</CodeBlock>
    ),
    table: ({ children, ...props }) => (
      <div className="md-table-wrap">
        <table {...props}>{children}</table>
      </div>
    ),
    a: ({ href, children, ...props }) => (
      <a
        href={href}
        target={href?.startsWith('http') ? '_blank' : undefined}
        rel={href?.startsWith('http') ? 'noreferrer noopener' : undefined}
        className="font-medium text-[var(--signal)] underline decoration-[var(--signal)]/35 underline-offset-4 transition-colors hover:decoration-[var(--signal)]"
        {...props}
      >
        {children}
      </a>
    ),
    'inline-badge': ({ 'data-tone': tone, children }) => (
      <InlineBadge tone={tone}>{children}</InlineBadge>
    ),
  }

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkInlineBadges]}
      rehypePlugins={[[rehypeHighlight, { ignoreMissing: true, plainText: ['mermaid'] }]]}
      components={components}
    >
      {content}
    </ReactMarkdown>
  )
}

function renderContainerSegment(
  segment: RichContainerSegment,
  key: string,
  onImageClick?: (src: string, alt: string) => void
): React.ReactNode {
  const { type, attrs, body } = segment

  switch (type) {
    case 'callout': {
      return (
        <CalloutBlock key={key} type={attrs.type} title={attrs.title}>
          <MarkdownRenderer content={body} onImageClick={onImageClick} nested />
        </CalloutBlock>
      )
    }

    case 'compare': {
      const { children } = splitChildBlocks(body)
      const leftChild =
        children.find((c) => c.type === 'left') ?? children[0]
      const rightChild =
        children.find((c) => c.type === 'right') ?? children[1]

      if (!leftChild || !rightChild) {
        return (
          <MarkdownFragment
            key={key}
            content={body}
            onImageClick={onImageClick}
          />
        )
      }

      return (
        <CompareBlock
          key={key}
          left={{
            title: leftChild.attrs.title || 'Option A',
            badge: leftChild.attrs.badge,
            tone: normalizeTone(leftChild.attrs.tone, 'neutral'),
            content: (
              <MarkdownRenderer
                content={leftChild.body}
                onImageClick={onImageClick}
                nested
              />
            ),
          }}
          right={{
            title: rightChild.attrs.title || 'Option B',
            badge: rightChild.attrs.badge,
            tone: normalizeTone(rightChild.attrs.tone, 'signal'),
            content: (
              <MarkdownRenderer
                content={rightChild.body}
                onImageClick={onImageClick}
                nested
              />
            ),
          }}
          verdict={
            attrs.verdict ? (
              <MarkdownRenderer
                content={attrs.verdict}
                onImageClick={onImageClick}
                nested
                inline
              />
            ) : undefined
          }
        />
      )
    }

    case 'card-grid': {
      const { children } = splitChildBlocks(body)
      const cols = attrs.cols === '3' ? 3 : 2
      const cards = children
        .filter((c) => c.type === 'card')
        .map((c) => ({
          tag: c.attrs.tag,
          title: c.attrs.title || '',
          tone: normalizeTone(c.attrs.tone, 'neutral'),
          content: (
            <MarkdownRenderer
              content={c.body}
              onImageClick={onImageClick}
              nested
            />
          ),
        }))

      return <CardGridBlock key={key} cols={cols} items={cards} />
    }

    case 'steps': {
      const { children } = splitChildBlocks(body)
      const variant = attrs.variant === 'timeline' ? 'timeline' : 'process'
      const steps = children
        .filter((c) => c.type === 'step')
        .map((c) => ({
          title: c.attrs.title || '',
          badge: c.attrs.badge,
          tone: c.attrs.tone,
          content: (
            <MarkdownRenderer
              content={c.body}
              onImageClick={onImageClick}
              nested
            />
          ),
        }))

      return <StepsBlock key={key} variant={variant} items={steps} />
    }

    case 'details': {
      const defaultOpen = attrs.open === 'true'
      return (
        <DetailsBlock
          key={key}
          title={attrs.title || 'Details'}
          kind={attrs.kind}
          defaultOpen={defaultOpen}
        >
          <MarkdownRenderer content={body} onImageClick={onImageClick} nested />
        </DetailsBlock>
      )
    }

    case 'layers': {
      const { children } = splitChildBlocks(body)
      const direction = attrs.direction === 'up' ? 'up' : 'down'
      const layers = children
        .filter((c) => c.type === 'layer')
        .map((c) => ({
          level: c.attrs.level,
          title: c.attrs.title || '',
          tone: c.attrs.tone ? normalizeTone(c.attrs.tone) : undefined,
          highlight: c.attrs.highlight === 'true',
          content: c.body ? (
            <MarkdownRenderer
              content={c.body}
              onImageClick={onImageClick}
              nested
            />
          ) : null,
        }))

      return (
        <LayersBlock
          key={key}
          direction={direction}
          scale={attrs.scale}
          items={layers}
        />
      )
    }

    case 'tabs': {
      const { children } = splitChildBlocks(body)
      const tabs = children
        .filter((c) => c.type === 'tab')
        .map((c, idx) => ({
          label: c.attrs.label || `Tab ${idx + 1}`,
          content: (
            <MarkdownRenderer
              content={c.body}
              onImageClick={onImageClick}
              nested
            />
          ),
        }))

      return <TabsBlock key={key} items={tabs} />
    }

    case 'fact-strip': {
      const rawItems = parseFactStripItems(body)
      const items = rawItems.map((item) => ({
        key: item.key,
        description: item.description ? (
          <MarkdownRenderer
            content={item.description}
            onImageClick={onImageClick}
            nested
            inline
          />
        ) : null,
      }))
      return <FactStripBlock key={key} items={items} />
    }

    case 'stepper': {
      const { children } = splitChildBlocks(body)
      const frames = children
        .filter((c) => c.type === 'frame')
        .map((c, idx) => ({
          label: c.attrs.label || `Step ${idx + 1}`,
          state: c.attrs.state,
          content: (
            <MarkdownRenderer
              content={c.body}
              onImageClick={onImageClick}
              nested
            />
          ),
        }))
      return <FlowStepperBlock key={key} title={attrs.title} frames={frames} />
    }

    case 'columns': {
      const { children } = splitChildBlocks(body)
      const cols = attrs.cols === '3' ? 3 : 2
      const ratio =
        attrs.ratio === '60/40' || attrs.ratio === '40/60'
          ? attrs.ratio
          : '50/50'
      const items = children
        .filter((c) => c.type === 'col')
        .map((c) => ({
          title: c.attrs.title,
          content: (
            <MarkdownRenderer
              content={c.body}
              onImageClick={onImageClick}
              nested
            />
          ),
        }))
      return (
        <ColumnsBlock key={key} cols={cols} ratio={ratio} items={items} />
      )
    }

    case 'quote': {
      return (
        <PullQuoteBlock key={key} label={attrs.label} cite={attrs.cite}>
          <MarkdownRenderer content={body} onImageClick={onImageClick} nested />
        </PullQuoteBlock>
      )
    }

    case 'checklist': {
      const rawItems = parseChecklistItems(body)
      const items = rawItems.map((item) => ({
        status: item.status,
        title: (
          <MarkdownRenderer
            content={item.title}
            onImageClick={onImageClick}
            nested
            inline
          />
        ),
        description: item.description ? (
          <MarkdownRenderer
            content={item.description}
            onImageClick={onImageClick}
            nested
            inline
          />
        ) : undefined,
      }))
      return <ChecklistBlock key={key} title={attrs.title} items={items} />
    }

    case 'code-group': {
      const items = parseCodeGroupItems(body)
      return <CodeGroupBlock key={key} items={items} />
    }
  }
}

export function MarkdownRenderer({
  content,
  onImageClick,
  nested = false,
  inline = false,
}: MarkdownRendererProps) {
  const segments = useMemo(() => parseRichBlocks(content), [content])

  const rendered = segments.map((seg, idx) => {
    if (seg.kind === 'markdown') {
      return (
        <MarkdownFragment
          key={`md-${idx}`}
          content={seg.content}
          onImageClick={onImageClick}
        />
      )
    }
    return renderContainerSegment(seg, `rich-${seg.type}-${idx}`, onImageClick)
  })

  if (inline) {
    return <span className="md-prose-inline">{rendered}</span>
  }

  if (nested) {
    return <>{rendered}</>
  }

  return <div className="md-prose">{rendered}</div>
}
