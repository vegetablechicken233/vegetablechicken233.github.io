import React from 'react'

interface PullQuoteBlockProps {
  label?: string
  cite?: string
  children: React.ReactNode
}

export function PullQuoteBlock({ label, cite, children }: PullQuoteBlockProps) {
  return (
    <figure
      data-rich-component="quote"
      className="relative my-8 border-y border-border/80 py-6 pl-5 sm:pl-7"
    >
      {/* Crisp terracotta editorial bar */}
      <span
        aria-hidden="true"
        className="absolute top-6 bottom-6 left-0 w-[3px] rounded-full bg-[var(--signal)]"
      />

      {label && (
        <div className="mb-2.5 font-mono text-[11px] font-semibold tracking-[0.08em] text-[var(--signal)] uppercase">
          {label}
        </div>
      )}

      <div className="md-prose-compact text-[1.12rem] font-medium leading-[1.68] tracking-[-0.015em] text-foreground sm:text-[1.2rem]">
        {children}
      </div>

      {cite && (
        <figcaption className="mt-3 font-mono text-[12px] text-muted-foreground">
          — {cite}
        </figcaption>
      )}
    </figure>
  )
}
