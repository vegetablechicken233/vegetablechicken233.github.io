import React, { useId, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'

export interface TabItemData {
  label: string
  content: React.ReactNode
}

interface TabsBlockProps {
  items: TabItemData[]
}

export function TabsBlock({ items }: TabsBlockProps) {
  const [activeIdx, setActiveIdx] = useState(0)
  const groupId = useId()

  if (items.length === 0) return null
  const safeIdx = Math.min(activeIdx, items.length - 1)

  return (
    <section
      data-rich-component="tabs"
      className="my-6 overflow-hidden rounded-xl border border-border bg-card shadow-[var(--card-shadow)]"
    >
      {/* Spring-animated underline tab bar */}
      <div
        role="tablist"
        className="flex items-center gap-1 overflow-x-auto border-b border-border bg-[var(--surface-subtle)]/70 px-2.5 pt-2"
      >
        {items.map((item, idx) => {
          const isActive = idx === safeIdx
          return (
            <button
              key={`${item.label}-${idx}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveIdx(idx)}
              className={`relative shrink-0 cursor-pointer rounded-t-md px-3 py-2 text-[13px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--signal)] ${
                isActive
                  ? 'text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <span className="relative z-10">{item.label}</span>
              {isActive && (
                <motion.span
                  layoutId={`tabs-underline-${groupId}`}
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                  className="absolute inset-x-1.5 bottom-0 h-[2px] rounded-full bg-[var(--signal)]"
                />
              )}
            </button>
          )
        })}
      </div>

      {/* Tab content panel */}
      <div role="tabpanel" className="p-4 sm:p-5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={safeIdx}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="md-prose-compact"
          >
            {items[safeIdx].content}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
