import React, { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { BookOpenCheck, ChevronDown, Code2, FileText } from 'lucide-react'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getCopy } from '@/lib/i18n'
import { InlineBadge } from '@/components/rich/InlineBadge'
import type { SemanticTone } from '@/lib/tones'

export type DetailsKind = 'code' | 'proof' | 'case'

function normalizeKind(raw?: string): DetailsKind {
  const v = (raw ?? 'case').trim().toLowerCase()
  if (v === 'code') return 'code'
  if (v === 'proof') return 'proof'
  return 'case'
}

const KIND_META: Record<
  DetailsKind,
  { tone: SemanticTone; icon: React.ComponentType<{ className?: string }> }
> = {
  code: { tone: 'neutral', icon: Code2 },
  proof: { tone: 'signal', icon: BookOpenCheck },
  case: { tone: 'amber', icon: FileText },
}

interface DetailsBlockProps {
  title: string
  kind?: string
  defaultOpen?: boolean
  children: React.ReactNode
}

export function DetailsBlock({
  title,
  kind,
  defaultOpen = false,
  children,
}: DetailsBlockProps) {
  const { locale } = useAppPreferences()
  const copy = getCopy(locale)
  const [open, setOpen] = useState(defaultOpen)

  const resolvedKind = normalizeKind(kind)
  const meta = KIND_META[resolvedKind]
  const Icon = meta.icon
  const kindLabel = copy.post.rich.details[resolvedKind]

  return (
    <div
      data-rich-component="details"
      data-open={open ? 'true' : 'false'}
      className="my-5 overflow-hidden rounded-xl border border-border bg-card shadow-[var(--card-shadow)] transition-colors hover:border-border-strong"
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--surface-subtle)]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--signal)] focus-visible:ring-inset sm:px-4.5"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
          <span className="truncate text-[14px] font-medium text-foreground">
            {title}
          </span>
        </span>

        <span className="flex shrink-0 items-center gap-2">
          <InlineBadge tone={meta.tone}>{kindLabel}</InlineBadge>
          <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">
            {open ? copy.post.rich.details.collapse : copy.post.rich.details.expand}
          </span>
          <motion.span
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="inline-flex text-muted-foreground"
          >
            <ChevronDown className="h-4 w-4" />
          </motion.span>
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t border-border/80 bg-[var(--surface-subtle)]/35 px-4 py-4 sm:px-5">
              <div className="md-prose-compact">{children}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
