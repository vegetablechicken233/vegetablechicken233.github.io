import React from 'react'
import { normalizeTone, TONE_STYLES, type SemanticTone } from '@/lib/tones'

interface InlineBadgeProps {
  tone?: string
  children?: React.ReactNode
  className?: string
}

export function InlineBadge({ tone, children, className = '' }: InlineBadgeProps) {
  const resolved: SemanticTone = normalizeTone(tone, 'neutral')
  const style = TONE_STYLES[resolved]

  return (
    <span
      className={`inline-flex items-center rounded-[5px] border px-1.5 py-[2px] align-[1px] font-mono text-[11px] font-medium leading-[1.2] tracking-[0.01em] whitespace-nowrap ${style.badge} ${className}`}
    >
      {children}
    </span>
  )
}
