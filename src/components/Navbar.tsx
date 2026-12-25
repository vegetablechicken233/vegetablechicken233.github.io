import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Command, Moon, Search, Sun } from 'lucide-react'
import { SITE_PROFILE } from '@content/profile'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getCopy } from '@/lib/i18n'
import { ScrollProgress } from '@/components/atoms/motion-primitives/scroll-progress'
import { cn } from '@/lib/utils'

interface NavbarProps {
  onOpenCommand: () => void
}

const NAV_IDS = ['hero', 'methodology', 'projects', 'capabilities'] as const
type NavId = (typeof NAV_IDS)[number]

export function Navbar({ onOpenCommand }: NavbarProps) {
  const { locale, toggleLocale, theme, toggleTheme } = useAppPreferences()
  const copy = getCopy(locale)
  const [activeSection, setActiveSection] = useState<NavId>('hero')

  useEffect(() => {
    const updateActive = () => {
      if (window.scrollY < 140) {
        setActiveSection('hero')
        return
      }
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80
      if (nearBottom) {
        setActiveSection('capabilities')
        return
      }
      let current: NavId = 'hero'
      for (const id of NAV_IDS) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= 180) {
          current = id
        }
      }
      setActiveSection(current)
    }

    updateActive()
    window.addEventListener('scroll', updateActive, { passive: true })
    window.addEventListener('resize', updateActive, { passive: true })
    return () => {
      window.removeEventListener('scroll', updateActive)
      window.removeEventListener('resize', updateActive)
    }
  }, [])

  const navLinks: { id: NavId; label: string }[] = [
    { id: 'hero', label: copy.nav.hero },
    { id: 'methodology', label: copy.nav.methodology },
    { id: 'projects', label: copy.nav.projects },
    { id: 'capabilities', label: copy.nav.capabilities },
  ]

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      {/* Ultra-fine 1.5px terracotta reading progress filament */}
      <ScrollProgress
        className="fixed inset-x-0 top-0 z-50 h-[2px] bg-[var(--signal)]"
        springOptions={{ stiffness: 260, damping: 38, restDelta: 0.001 }}
      />

      <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: Clean Author Wordmark */}
        <a
          href="#hero"
          className="group flex shrink-0 items-center gap-2.5 text-foreground"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-[5px] border border-border-strong bg-card font-mono text-[11px] font-bold text-foreground transition-colors group-hover:border-[var(--signal)]">
            X
          </span>
          <span className="text-[14px] font-semibold tracking-[-0.02em]">
            {SITE_PROFILE.name}
          </span>
          <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">
            /{SITE_PROFILE.handle}
          </span>
        </a>

        {/* Center: 4 Clean Editorial Anchor Links with Spring Underline */}
        <nav
          aria-label="Primary navigation"
          className="hidden h-full items-stretch gap-1 md:flex"
        >
          {navLinks.map((item) => {
            const isActive = activeSection === item.id
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setActiveSection(item.id)}
                className={cn(
                  'relative flex items-center px-3.5 text-[13.5px] font-medium transition-colors',
                  isActive
                    ? 'text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="editorial-nav-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute right-3.5 bottom-0 left-3.5 h-[2px] bg-[var(--signal)]"
                  />
                )}
              </a>
            )
          })}
        </nav>

        {/* Right: ZH/EN, Light/Dark, Cmd+K */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={copy.nav.switchLang}
            title={copy.nav.switchLang}
            className="inline-flex h-8 cursor-pointer items-center rounded-[6px] border border-border-strong bg-[var(--surface-recessed)] p-0.5 font-mono text-[11px] font-semibold"
          >
            <span
              className={cn(
                'rounded-[4px] px-2 py-0.5 leading-none transition-colors',
                locale === 'zh'
                  ? 'bg-[#1F2126] text-[#FCFBF8] dark:bg-[#ECEAE4] dark:text-[#141519]'
                  : 'text-muted-foreground'
              )}
            >
              ZH
            </span>
            <span
              className={cn(
                'rounded-[4px] px-2 py-0.5 leading-none transition-colors',
                locale === 'en'
                  ? 'bg-[#1F2126] text-[#FCFBF8] dark:bg-[#ECEAE4] dark:text-[#141519]'
                  : 'text-muted-foreground'
              )}
            >
              EN
            </span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? copy.nav.switchToDark : copy.nav.switchToLight}
            title={theme === 'light' ? copy.nav.switchToDark : copy.nav.switchToLight}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] border border-border-strong bg-card text-foreground transition-colors hover:bg-secondary"
          >
            {theme === 'light' ? (
              <Sun className="h-3.5 w-3.5 text-[var(--signal)]" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-[var(--signal)]" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="Open command palette"
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[6px] border border-border-strong bg-card px-2.5 text-[12px] font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{copy.nav.commandHint}</span>
            <kbd className="inline-flex items-center gap-0.5 rounded border border-border bg-[var(--surface-recessed)] px-1 py-0.5 font-mono text-[10px]">
              <Command className="h-2.5 w-2.5" />K
            </kbd>
          </button>
        </div>
      </div>
    </header>
  )
}
