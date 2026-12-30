import { cn } from '@/lib/utils'

interface CrosshairMarkProps {
  className?: string
}

/**
 * Vercel-inspired 1px architectural registration crosshair (+)
 * placed gently at grid rail intersections.
 */
export function CrosshairMark({ className }: CrosshairMarkProps) {
  return (
    <svg
      aria-hidden="true"
      width="11"
      height="11"
      viewBox="0 0 11 11"
      fill="none"
      className={cn('pointer-events-none select-none text-[var(--border-strong)]', className)}
    >
      <path d="M5.5 0V11M0 5.5H11" stroke="currentColor" strokeWidth="1" />
    </svg>
  )
}
