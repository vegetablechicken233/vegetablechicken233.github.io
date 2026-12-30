import React from 'react'
import { Scale } from 'lucide-react'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getCopy } from '@/lib/i18n'
import { normalizeTone, TONE_STYLES, type SemanticTone } from '@/lib/tones'
import { InlineBadge } from '@/components/rich/InlineBadge'

export interface CompareColumnData {
  title: string
  badge?: string
  tone?: SemanticTone
  content: React.ReactNode
}

interface CompareBlockProps {
  left: CompareColumnData
  right: CompareColumnData
  verdict?: React.ReactNode
}

function ComparePane({
  column,
  isRight,
}: {
  column: CompareColumnData
  isRight?: boolean
}) {
  const tone = normalizeTone(column.tone, 'neutral')
  const style = TONE_STYLES[tone]

  return (
    <div
      className={`min-w-0 p-4 sm:p-5 ${
        isRight ? 'border-t border-border md:border-t-0 md:border-l' : ''
      }`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-border/75 pb-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className={`h-2 w-2 shrink-0 rounded-full ${style.dot}`}
          />
          <h4 className="truncate text-[14.5px] font-semibold tracking-[-0.012em] text-foreground">
            {column.title}
          </h4>
        </div>
        {column.badge && (
          <InlineBadge tone={tone}>{column.badge}</InlineBadge>
        )}
      </div>
      <div className="md-prose-compact text-[var(--prose-body)]">
        {column.content}
      </div>
    </div>
  )
}

export function CompareBlock({ left, right, verdict }: CompareBlockProps) {
  const { locale } = useAppPreferences()
  const copy = getCopy(locale)

  return (
    <section
      data-rich-component="compare"
      className="my-6 overflow-hidden rounded-xl border border-border bg-card shadow-[var(--card-shadow)]"
    >
      <div className="grid grid-cols-1 md:grid-cols-2">
        <ComparePane column={left} />
        <ComparePane column={right} isRight />
      </div>

      {verdict && (
        <div className="flex items-start gap-2.5 border-t border-border bg-[var(--surface-subtle)] px-4 py-3 text-[13.5px] leading-relaxed text-foreground sm:px-5">
          <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-[5px] border border-[var(--tone-signal-border)] bg-[var(--tone-signal-bg)] px-1.5 py-[2px] font-mono text-[10.5px] font-semibold tracking-wider text-[var(--tone-signal-fg)] uppercase">
            <Scale className="h-3 w-3" />
            <span>{copy.post.rich.compare.verdict}</span>
          </span>
          <div className="md-prose-inline min-w-0 flex-1 text-foreground/90">
            {verdict}
          </div>
        </div>
      )}
    </section>
  )
}
