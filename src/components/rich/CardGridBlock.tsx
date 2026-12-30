import React from 'react'
import { normalizeTone, TONE_STYLES, type SemanticTone } from '@/lib/tones'
import { InlineBadge } from '@/components/rich/InlineBadge'

export interface CardGridItem {
  tag?: string
  title: string
  tone?: SemanticTone
  content: React.ReactNode
}

interface CardGridBlockProps {
  cols?: 2 | 3
  items: CardGridItem[]
}

export function CardGridBlock({ cols = 2, items }: CardGridBlockProps) {
  const gridClass =
    cols === 3
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
      : 'grid-cols-1 md:grid-cols-2'

  return (
    <div
      data-rich-component="card-grid"
      className={`my-6 grid gap-3.5 ${gridClass}`}
    >
      {items.map((item, idx) => {
        const tone = normalizeTone(item.tone, 'neutral')
        const style = TONE_STYLES[tone]

        return (
          <div
            key={`${item.title}-${idx}`}
            className={`group relative flex min-w-0 flex-col rounded-xl border border-border bg-card p-4 shadow-[var(--card-shadow)] transition-all duration-200 hover:shadow-[var(--card-shadow-hover)] ${style.cardBorderHover}`}
          >
            {/* Subtle top-edge sheen on hover */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-4 top-0 h-[1.5px] rounded-full opacity-0 transition-opacity duration-200 group-hover:opacity-100 ${style.accentBar}`}
            />

            {item.tag && (
              <div className="mb-2.5">
                <InlineBadge tone={tone}>{item.tag}</InlineBadge>
              </div>
            )}

            {item.title && (
              <h4 className="mb-2 text-[14.5px] font-semibold leading-snug tracking-[-0.012em] text-foreground">
                {item.title}
              </h4>
            )}

            <div className="md-prose-compact flex-1 text-[13.5px] leading-[1.68] text-[var(--prose-body)]">
              {item.content}
            </div>
          </div>
        )
      })}
    </div>
  )
}
