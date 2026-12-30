import React, { useState } from 'react'
import { ArrowDown, ArrowUp, RotateCcw } from 'lucide-react'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getCopy } from '@/lib/i18n'
import { normalizeTone, TONE_STYLES, type SemanticTone } from '@/lib/tones'
import { InlineBadge } from '@/components/rich/InlineBadge'

export interface LayerItemData {
  level?: string
  title: string
  tone?: SemanticTone
  highlight?: boolean
  content: React.ReactNode
}

interface LayersBlockProps {
  direction?: 'down' | 'up'
  scale?: string
  items: LayerItemData[]
}

export function LayersBlock({
  direction = 'down',
  scale,
  items,
}: LayersBlockProps) {
  const { locale } = useAppPreferences()
  const copy = getCopy(locale)
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null)
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)

  const activeIdx = selectedIdx ?? hoveredIdx
  const DirectionIcon = direction === 'up' ? ArrowUp : ArrowDown
  const directionLabel =
    direction === 'up'
      ? copy.post.rich.layers.directionUp
      : copy.post.rich.layers.directionDown

  return (
    <section
      data-rich-component="layers"
      className="my-6 overflow-hidden rounded-xl border border-border bg-card shadow-[var(--card-shadow)]"
    >
      {/* Top scale / interaction header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 bg-[var(--surface-subtle)]/75 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-muted-foreground">
            <DirectionIcon className="h-3.5 w-3.5 text-[var(--signal)]" />
            <span>{directionLabel}</span>
          </span>
          {scale && (
            <>
              <span aria-hidden="true" className="text-border-strong">
                ·
              </span>
              <span className="font-mono text-[11px] text-foreground/85">
                {scale}
              </span>
            </>
          )}
        </div>

        {selectedIdx !== null ? (
          <button
            type="button"
            onClick={() => setSelectedIdx(null)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-card px-2 py-0.5 font-mono text-[11px] text-foreground transition-colors hover:border-[var(--signal)] hover:text-[var(--signal)]"
          >
            <RotateCcw className="h-3 w-3" />
            <span>{copy.post.rich.layers.clearFocus}</span>
          </button>
        ) : (
          <span className="font-mono text-[11px] text-muted-foreground">
            {copy.post.rich.layers.clickHint}
          </span>
        )}
      </div>

      {/* Layered stack */}
      <div className="relative p-3.5 sm:p-4">
        <div className="space-y-2">
          {items.map((item, idx) => {
            const tone = normalizeTone(
              item.tone,
              item.highlight ? 'signal' : 'neutral'
            )
            const style = TONE_STYLES[tone]
            const isSelected = selectedIdx === idx
            const isDimmed = selectedIdx !== null && selectedIdx !== idx
            const isActive = activeIdx === idx || (selectedIdx === null && item.highlight)

            return (
              <div key={`${item.title}-${idx}`} className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIdx((prev) => (prev === idx ? null : idx))
                  }
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  aria-pressed={isSelected}
                  data-layer-index={idx}
                  data-active={isSelected ? 'true' : 'false'}
                  className={`relative flex w-full cursor-pointer flex-col rounded-lg border px-3.5 py-3 text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--signal)] sm:px-4 sm:py-3.5 ${
                    isSelected
                      ? `${style.border} ${style.bg} shadow-xs`
                      : item.highlight
                        ? `${style.border} ${style.bg}`
                        : 'border-border bg-background/60 hover:border-border-strong hover:bg-[var(--surface-subtle)]/75'
                  } ${isDimmed ? 'opacity-45 hover:opacity-80' : 'opacity-100'}`}
                >
                  {/* Left active indicator strip */}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-y-2 left-0 w-[3px] rounded-r-full transition-opacity duration-200 ${style.accentBar} ${
                      isActive ? 'opacity-100' : 'opacity-25'
                    }`}
                  />

                  <div className="flex flex-wrap items-center gap-2 pl-1.5">
                    {item.level && (
                      <InlineBadge tone={tone}>{item.level}</InlineBadge>
                    )}
                    <span className="text-[14px] font-semibold tracking-[-0.012em] text-foreground">
                      {item.title}
                    </span>
                  </div>

                  {item.content && (
                    <div className="md-prose-compact mt-2 pl-1.5 text-[13.5px] leading-[1.66] text-[var(--prose-body)]">
                      {item.content}
                    </div>
                  )}
                </button>

                {/* Directional flow connector between layers */}
                {idx < items.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="flex justify-center py-0.5 text-muted-foreground/50"
                  >
                    <DirectionIcon className="h-3.5 w-3.5" />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
