import React from 'react'

export interface ColumnItemData {
  title?: string
  content: React.ReactNode
}

interface ColumnsBlockProps {
  cols?: 2 | 3
  ratio?: '50/50' | '60/40' | '40/60'
  items: ColumnItemData[]
}

export function ColumnsBlock({
  cols = 2,
  ratio = '50/50',
  items,
}: ColumnsBlockProps) {
  if (items.length === 0) return null

  let gridClass = 'grid-cols-1 md:grid-cols-2'
  if (cols === 3) {
    gridClass = 'grid-cols-1 md:grid-cols-3'
  } else if (ratio === '60/40') {
    gridClass = 'grid-cols-1 md:grid-cols-[3fr_2fr]'
  } else if (ratio === '40/60') {
    gridClass = 'grid-cols-1 md:grid-cols-[2fr_3fr]'
  }

  return (
    <div
      data-rich-component="columns"
      className={`my-6 grid items-start gap-4 sm:gap-5 ${gridClass}`}
    >
      {items.map((col, idx) => (
        <div
          key={`${col.title ?? 'col'}-${idx}`}
          className="min-w-0 rounded-xl border border-border/80 bg-card/70 p-4 sm:p-4.5"
        >
          {col.title && (
            <h4 className="mb-3 border-b border-border/75 pb-2 font-mono text-[12px] font-semibold tracking-wide text-foreground">
              {col.title}
            </h4>
          )}
          <div className="md-prose-compact text-[var(--prose-body)]">
            {col.content}
          </div>
        </div>
      ))}
    </div>
  )
}
