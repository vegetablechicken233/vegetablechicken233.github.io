import { useEffect, useState } from 'react'
import { ChevronDown, List } from 'lucide-react'
import type { MarkdownHeading } from '@/lib/content'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getCopy } from '@/lib/i18n'
import { cn } from '@/lib/utils'

interface TableOfContentsProps {
  headings: MarkdownHeading[]
  variant: 'sidebar' | 'inline'
}

export function TableOfContents({ headings, variant }: TableOfContentsProps) {
  const { locale } = useAppPreferences()
  const copy = getCopy(locale)
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? '')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (headings.length === 0) return
    setActiveId(headings[0].id)

    const onScroll = () => {
      const scrollTop = window.scrollY + 120
      let current = headings[0].id
      for (const h of headings) {
        const el = document.getElementById(h.id)
        if (el && el.offsetTop <= scrollTop) {
          current = h.id
        }
      }
      setActiveId(current)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [headings])

  if (headings.length === 0) return null

  const handleJump = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault()
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      setActiveId(id)
      window.history.replaceState(null, '', `#${id}`)
    }
    if (variant === 'inline') {
      setOpen(false)
    }
  }

  if (variant === 'inline') {
    return (
      <div className="mb-8 rounded-lg border border-border bg-[var(--surface-subtle)] xl:hidden">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-[13px] font-medium text-foreground"
        >
          <span className="inline-flex items-center gap-2">
            <List className="h-3.5 w-3.5 text-muted-foreground" />
            <span>{copy.post.tocToggle}</span>
          </span>
          <ChevronDown
            className={cn(
              'h-4 w-4 text-muted-foreground transition-transform duration-200',
              open && 'rotate-180'
            )}
          />
        </button>

        {open && (
          <nav
            aria-label={copy.post.tocTitle}
            className="border-t border-border px-4 py-3"
          >
            <ul className="space-y-2 text-[13px]">
              {headings.map((h) => (
                <li key={h.id} className={h.level === 3 ? 'pl-3.5' : ''}>
                  <a
                    href={`#${h.id}`}
                    onClick={(e) => handleJump(e, h.id)}
                    className={cn(
                      'block leading-snug transition-colors',
                      activeId === h.id
                        ? 'font-medium text-[var(--signal)]'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {h.text}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    )
  }

  return (
    <aside
      aria-label={copy.post.tocTitle}
      className="hidden w-[228px] shrink-0 xl:block"
    >
      <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-2">
        <div className="mb-3 font-mono text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
          {copy.post.tocTitle}
        </div>
        <ul className="space-y-2 border-l border-border text-[12.5px] leading-[1.45]">
          {headings.map((h) => {
            const isActive = activeId === h.id
            return (
              <li key={h.id} className="relative">
                {isActive && (
                  <span className="absolute top-0.5 bottom-0.5 -left-[1px] w-[2px] rounded-full bg-[var(--signal)]" />
                )}
                <a
                  href={`#${h.id}`}
                  onClick={(e) => handleJump(e, h.id)}
                  className={cn(
                    'block py-0.5 transition-colors',
                    h.level === 3 ? 'pl-6' : 'pl-3.5',
                    isActive
                      ? 'font-medium text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {h.text}
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </aside>
  )
}
