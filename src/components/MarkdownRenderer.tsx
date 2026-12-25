import React from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import { slugifyHeading } from '@/lib/content'

interface MarkdownRendererProps {
  content: string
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

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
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
              className="font-medium text-[var(--signal)] underline decoration-[var(--signal)]/40 underline-offset-4 transition-colors hover:decoration-[var(--signal)]"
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
