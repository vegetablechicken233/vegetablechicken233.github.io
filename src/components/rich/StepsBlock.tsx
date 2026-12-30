import React from 'react'
import { InlineBadge } from '@/components/rich/InlineBadge'

export interface StepItemData {
  title: string
  badge?: string
  tone?: string
  content: React.ReactNode
}

interface StepsBlockProps {
  variant?: 'process' | 'timeline'
  items: StepItemData[]
}

export function StepsBlock({ variant = 'process', items }: StepsBlockProps) {
  const isTimeline = variant === 'timeline'

  return (
    <ol
      data-rich-component="steps"
      data-variant={variant}
      className="!my-6 !list-none !pl-0 space-y-0"
    >
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1
        const stepNumber = String(idx + 1).padStart(2, '0')

        return (
          <li
            key={`${item.title}-${idx}`}
            className="relative !mb-0 flex gap-3.5 pb-6 last:pb-0 sm:gap-4"
          >
            {/* Left vertical hairline spine */}
            {!isLast && (
              <span
                aria-hidden="true"
                className="absolute top-7 bottom-1 left-[13px] w-px bg-border"
              />
            )}

            {/* Step node indicator */}
            <div className="relative z-10 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center">
              {isTimeline ? (
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[var(--tone-signal-border)] bg-card shadow-2xs">
                  <span className="h-2 w-2 rounded-full bg-[var(--signal)]" />
                </span>
              ) : (
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-border-strong bg-card font-mono text-[11px] font-semibold text-foreground shadow-2xs">
                  {stepNumber}
                </span>
              )}
            </div>

            {/* Step content */}
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="mb-1.5 flex flex-wrap items-center gap-2">
                <h4 className="text-[15px] font-semibold leading-snug tracking-[-0.015em] text-foreground">
                  {item.title}
                </h4>
                {item.badge && (
                  <InlineBadge tone={item.tone ?? (isTimeline ? 'signal' : 'neutral')}>
                    {item.badge}
                  </InlineBadge>
                )}
              </div>
              <div className="md-prose-compact text-[var(--prose-body)]">
                {item.content}
              </div>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
