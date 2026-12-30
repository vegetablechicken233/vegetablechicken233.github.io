import React from 'react'
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getCopy } from '@/lib/i18n'
import type { ChecklistStatus } from '@/lib/rich-markdown'
import { TONE_STYLES, type SemanticTone } from '@/lib/tones'
import { InlineBadge } from '@/components/rich/InlineBadge'

export interface ChecklistRenderedItem {
  status: ChecklistStatus
  title: React.ReactNode
  description?: React.ReactNode
}

interface ChecklistBlockProps {
  title?: string
  items: ChecklistRenderedItem[]
}

const STATUS_META: Record<
  ChecklistStatus,
  { tone: SemanticTone; icon: React.ComponentType<{ className?: string }> }
> = {
  pass: { tone: 'emerald', icon: CheckCircle2 },
  fail: { tone: 'rose', icon: XCircle },
  warn: { tone: 'amber', icon: AlertTriangle },
  info: { tone: 'neutral', icon: Info },
}

export function ChecklistBlock({ title, items }: ChecklistBlockProps) {
  const { locale } = useAppPreferences()
  const copy = getCopy(locale)

  if (items.length === 0) return null

  const passCount = items.filter((item) => item.status === 'pass').length
  const hasPassOrFail = items.some(
    (item) => item.status === 'pass' || item.status === 'fail'
  )

  return (
    <section
      data-rich-component="checklist"
      className="my-6 overflow-hidden rounded-xl border border-border bg-card shadow-[var(--card-shadow)]"
    >
      {(title || hasPassOrFail) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 bg-[var(--surface-subtle)]/75 px-4 py-2.5 sm:px-5">
          <h4 className="text-[13.5px] font-semibold tracking-[-0.01em] text-foreground">
            {title || 'Checklist'}
          </h4>
          {hasPassOrFail && (
            <InlineBadge tone={passCount === items.length ? 'emerald' : 'neutral'}>
              {copy.post.rich.checklist.summary(passCount, items.length)}
            </InlineBadge>
          )}
        </div>
      )}

      <ul className="!my-0 !list-none divide-y divide-border/75 !pl-0">
        {items.map((item, idx) => {
          const meta = STATUS_META[item.status]
          const style = TONE_STYLES[meta.tone]
          const Icon = meta.icon

          return (
            <li
              key={idx}
              className="!mb-0 flex items-start gap-3 px-4 py-3 sm:px-5"
            >
              <span
                className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${style.badge}`}
              >
                <Icon className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="md-prose-inline text-[14px] font-medium leading-snug text-foreground">
                  {item.title}
                </div>
                {item.description && (
                  <div className="md-prose-inline mt-1 text-[13px] leading-[1.6] text-muted-foreground">
                    {item.description}
                  </div>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
