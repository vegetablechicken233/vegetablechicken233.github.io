import React from 'react'
import { AlertTriangle, Compass, Info, ShieldAlert } from 'lucide-react'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getCopy } from '@/lib/i18n'
import { TONE_STYLES, type SemanticTone } from '@/lib/tones'

export type CalloutType = 'note' | 'thesis' | 'warning' | 'incident'

export function normalizeCalloutType(raw?: string): CalloutType {
  const v = (raw ?? 'note').trim().toLowerCase()
  if (v === 'thesis' || v === 'important') return 'thesis'
  if (v === 'warning' || v === 'warn' || v === 'caution') return 'warning'
  if (v === 'incident' || v === 'danger' || v === 'error') return 'incident'
  return 'note'
}

const CALLOUT_META: Record<
  CalloutType,
  { tone: SemanticTone; icon: React.ComponentType<{ className?: string }> }
> = {
  note: { tone: 'neutral', icon: Info },
  thesis: { tone: 'signal', icon: Compass },
  warning: { tone: 'amber', icon: AlertTriangle },
  incident: { tone: 'rose', icon: ShieldAlert },
}

interface CalloutBlockProps {
  type?: string
  title?: string
  children: React.ReactNode
}

export function CalloutBlock({ type, title, children }: CalloutBlockProps) {
  const { locale } = useAppPreferences()
  const copy = getCopy(locale)
  const kind = normalizeCalloutType(type)
  const meta = CALLOUT_META[kind]
  const tone = TONE_STYLES[meta.tone]
  const Icon = meta.icon
  const label = copy.post.rich.callout[kind]

  return (
    <aside
      data-rich-component="callout"
      data-callout-type={kind}
      className={`relative my-6 overflow-hidden rounded-xl border ${tone.border} ${tone.bg}`}
    >
      {/* Crisp 3px left semantic accent rail */}
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-[3px] ${tone.accentBar}`}
      />
      <div className="py-3.5 pr-4 pl-5 sm:py-4 sm:pr-5 sm:pl-5">
        <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span
            className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.06em] uppercase ${tone.text}`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span>{label}</span>
          </span>
          {title && (
            <>
              <span aria-hidden="true" className="text-border-strong">
                ·
              </span>
              <span className="text-[14px] font-semibold tracking-[-0.01em] text-foreground">
                {title}
              </span>
            </>
          )}
        </div>
        <div className="md-prose-compact text-foreground/90">{children}</div>
      </div>
    </aside>
  )
}
