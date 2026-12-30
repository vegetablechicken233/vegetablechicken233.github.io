import React, { useId, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getCopy } from '@/lib/i18n'
import { parseStateBoardItems } from '@/lib/rich-markdown'
import { parseStateValueAndTone } from '@/lib/tones'
import { InlineBadge } from '@/components/rich/InlineBadge'

export interface StepperFrameData {
  label: string
  state?: string
  content: React.ReactNode
}

interface FlowStepperBlockProps {
  title?: string
  frames: StepperFrameData[]
}

export function FlowStepperBlock({ title, frames }: FlowStepperBlockProps) {
  const { locale } = useAppPreferences()
  const copy = getCopy(locale)
  const [stepIdx, setStepIdx] = useState(0)
  const stepperId = useId()

  if (frames.length === 0) return null

  const safeIdx = Math.min(stepIdx, frames.length - 1)
  const current = frames[safeIdx]
  const stateEntries = parseStateBoardItems(current.state)
  const isFirst = safeIdx === 0
  const isLast = safeIdx === frames.length - 1

  return (
    <section
      data-rich-component="stepper"
      data-step-index={safeIdx}
      className="my-6 overflow-hidden rounded-xl border border-border bg-card shadow-[var(--card-shadow)]"
    >
      {/* Top title & progress counter */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 bg-[var(--surface-subtle)]/75 px-4 py-2.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rounded-full bg-[var(--signal)]"
          />
          <h4 className="truncate text-[13.5px] font-semibold tracking-[-0.01em] text-foreground">
            {title || current.label}
          </h4>
        </div>
        <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
          {copy.post.rich.stepper.stepOf(safeIdx + 1, frames.length)}
        </span>
      </div>

      {/* Compact step node rail (clickable jump, horizontally scrollable on narrow viewports) */}
      <div className="overflow-x-auto border-b border-border/75 px-3.5 py-2.5 sm:px-5">
        <div className="flex items-center gap-1.5 min-w-max">
          {frames.map((frame, idx) => {
            const active = idx === safeIdx
            const visited = idx < safeIdx
            const num = String(idx + 1).padStart(2, '0')
            return (
              <React.Fragment key={`${frame.label}-${idx}`}>
                <button
                  type="button"
                  onClick={() => setStepIdx(idx)}
                  aria-current={active ? 'step' : undefined}
                  className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--signal)] ${
                    active
                      ? 'border-[var(--tone-signal-border)] bg-[var(--tone-signal-bg)] text-foreground'
                      : visited
                        ? 'border-border bg-[var(--surface-subtle)]/70 text-foreground/85 hover:border-border-strong'
                        : 'border-transparent bg-transparent text-muted-foreground hover:border-border hover:bg-[var(--surface-subtle)]/50 hover:text-foreground'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={`stepper-active-${stepperId}`}
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      className="pointer-events-none absolute inset-0 rounded-lg border border-[var(--signal)]/50"
                    />
                  )}
                  <span
                    className={`font-mono text-[10.5px] font-semibold ${
                      active
                        ? 'text-[var(--signal)]'
                        : visited
                          ? 'text-foreground/75'
                          : 'text-muted-foreground'
                    }`}
                  >
                    {num}
                  </span>
                  <span className="whitespace-nowrap">{frame.label}</span>
                </button>

                {idx < frames.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`h-px w-3 shrink-0 transition-colors ${
                      idx < safeIdx ? 'bg-[var(--signal)]/45' : 'bg-border'
                    }`}
                  />
                )}
              </React.Fragment>
            )
          })}
        </div>
      </div>

      {/* Middle: State Board + Frame Mechanism Body */}
      <div className="p-4 sm:p-5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={safeIdx}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
          >
            {stateEntries.length > 0 && (
              <div className="mb-4 rounded-lg border border-border/80 bg-[var(--surface-subtle)]/65 p-3">
                <div className="mb-2 font-mono text-[10.5px] font-medium tracking-wider text-muted-foreground uppercase">
                  {copy.post.rich.stepper.stateLabel}
                </div>
                <div className="flex flex-wrap gap-2">
                  {stateEntries.map((entry, idx) => {
                    const parsed = parseStateValueAndTone(entry.rawValue)
                    return (
                      <div
                        key={`${entry.label}-${idx}`}
                        className="inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-[12px]"
                      >
                        {entry.label && (
                          <span className="font-mono text-[11px] text-muted-foreground">
                            {entry.label}:
                          </span>
                        )}
                        <InlineBadge tone={parsed.tone}>
                          {parsed.value}
                        </InlineBadge>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            <div className="md-prose-compact text-[var(--prose-body)]">
              {current.content}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer navigation controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/80 bg-[var(--surface-subtle)]/50 px-4 py-2.5 sm:px-5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isFirst}
            onClick={() => setStepIdx((prev) => Math.max(0, prev - 1))}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-[12.5px] font-medium text-foreground shadow-2xs transition-colors hover:border-border-strong disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{copy.post.rich.stepper.prev}</span>
          </button>

          <button
            type="button"
            disabled={isLast}
            onClick={() =>
              setStepIdx((prev) => Math.min(frames.length - 1, prev + 1))
            }
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--tone-signal-border)] bg-[var(--tone-signal-bg)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--tone-signal-fg)] shadow-2xs transition-colors hover:border-[var(--tone-signal-border-strong)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>{copy.post.rich.stepper.next}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          disabled={isFirst}
          onClick={() => setStepIdx(0)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-transparent px-2.5 py-1.5 font-mono text-[11.5px] text-muted-foreground transition-colors hover:border-border hover:bg-card hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35"
        >
          <RotateCcw className="h-3 w-3" />
          <span>{copy.post.rich.stepper.reset}</span>
        </button>
      </div>
    </section>
  )
}
