import React from 'react'

export interface FactStripRenderedItem {
  key: string
  description: React.ReactNode
}

interface FactStripBlockProps {
  items: FactStripRenderedItem[]
}

export function FactStripBlock({ items }: FactStripBlockProps) {
  if (items.length === 0) return null

  const colClass =
    items.length === 2
      ? 'sm:grid-cols-2'
      : items.length === 4
        ? 'sm:grid-cols-2 lg:grid-cols-4'
        : 'sm:grid-cols-2 lg:grid-cols-3'

  return (
    <section
      data-rich-component="fact-strip"
      className="my-6 overflow-hidden rounded-xl border border-border bg-card shadow-[var(--card-shadow)]"
    >
      <div
        className={`grid grid-cols-1 gap-px bg-border ${colClass}`}
      >
        {items.map((item, idx) => (
          <div
            key={`${item.key}-${idx}`}
            className="flex min-w-0 flex-col justify-between bg-card px-4 py-3.5 sm:px-4.5 sm:py-4"
          >
            <div className="font-mono text-[13.5px] font-semibold tracking-[-0.015em] text-foreground break-words">
              {item.key}
            </div>
            {item.description && (
              <div className="md-prose-inline mt-1.5 text-[12.5px] leading-[1.58] text-muted-foreground">
                {item.description}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
