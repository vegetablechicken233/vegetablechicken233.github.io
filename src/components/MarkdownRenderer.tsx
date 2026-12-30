import React, { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import { Check, Copy, Maximize2 } from 'lucide-react'
import { slugifyHeading } from '@/lib/content'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getCopy } from '@/lib/i18n'

interface MarkdownRendererProps {
  content: string
  onImageClick?: (src: string, alt: string) => void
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

function CodeBlock({ children }: { children?: React.ReactNode }) {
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
  alertType: 'NOTE' | 'IMPORTANT' | null
  cleaned: React.ReactNode
} {
  const rawText = getPlainText(children).trim()
  let alertType: 'NOTE' | 'IMPORTANT' | null = null
  if (rawText.startsWith('[!NOTE]')) alertType = 'NOTE'
  else if (rawText.startsWith('[!IMPORTANT]')) alertType = 'IMPORTANT'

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

export function MarkdownRenderer({ content, onImageClick }: MarkdownRendererProps) {
  const { locale } = useAppPreferences()
  const copy = getCopy(locale)

  return (
    <div className="md-prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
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
              const label =
                alertType === 'IMPORTANT'
                  ? copy.post.calloutImportant
                  : copy.post.calloutNote
              return (
                <blockquote {...props}>
                  <div className="mb-1.5 font-mono text-[11px] font-semibold tracking-wider text-[var(--signal)] uppercase">
                    {label}
                  </div>
                  {cleaned}
                </blockquote>
              )
            }
            return <blockquote {...props}>{children}</blockquote>
          },
          pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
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
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
