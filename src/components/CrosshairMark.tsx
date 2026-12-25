import { cn } from '@/lib/utils'

/** Swiss architectural 1px crosshair corner marker (inspired by Vercel Geist) */
export function CrosshairMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute z-20 flex h-3 w-3 select-none items-center justify-center font-mono text-[11px] leading-none text-foreground/35',
        className
      )}
    >
      +
    </span>
  )
}
