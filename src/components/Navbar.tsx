import { Link, useLocation } from 'wouter'
import { motion } from 'motion/react'
import { Command, Moon, Search, Sun } from 'lucide-react'
import { SITE_PROFILE } from '@content/profile'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getCopy } from '@/lib/i18n'
import { cn } from '@/lib/utils'

interface NavbarProps {
  onOpenCommand: () => void
}

export function Navbar({ onOpenCommand }: NavbarProps) {
  const { locale, toggleLocale, theme, toggleTheme } = useAppPreferences()
  const copy = getCopy(locale)
  const [location] = useLocation()

  const navItems = [
    {
      href: '/',
      label: copy.nav.writing,
      isActive: location === '/' || location.startsWith('/posts/'),
    },
    {
      href: '/archive',
      label: copy.nav.archive,
      isActive: location === '/archive',
    },
    {
      href: '/about',
      label: copy.nav.about,
      isActive: location === '/about',
    },
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/88 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1040px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: Plain wordmark + desktop navigation */}
        <div className="flex min-w-0 items-center gap-6 sm:gap-8">
          <Link
            href="/"
            className="shrink-0 text-[15px] font-semibold tracking-[-0.02em] text-foreground transition-colors hover:text-[var(--signal)]"
          >
            {SITE_PROFILE.name}
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 sm:flex"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'relative rounded-md px-2.5 py-1.5 text-[13.5px] font-medium transition-colors',
                  item.isActive
                    ? 'text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <span>{item.label}</span>
                {item.isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute right-2.5 -bottom-[11px] left-2.5 h-[2px] rounded-full bg-[var(--signal)]"
                  />
                )}
              </Link>
            ))}
          </nav>
        </div>

        {/* Right: Minimal controls (ZH/EN, Theme, Search) */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={copy.nav.switchLang}
            title={copy.nav.switchLang}
            className="inline-flex h-8 cursor-pointer items-center rounded-md border border-border bg-transparent px-2 font-mono text-[11.5px] font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            {locale === 'zh' ? 'EN' : '中文'}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? copy.nav.switchToDark : copy.nav.switchToLight}
            title={theme === 'light' ? copy.nav.switchToDark : copy.nav.switchToLight}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-border bg-transparent text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            {theme === 'light' ? (
              <Moon className="h-3.5 w-3.5" />
            ) : (
              <Sun className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCommand}
            aria-label={copy.nav.search}
            title={`${copy.nav.search} (⌘K)`}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-transparent px-2 text-[12px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:px-2.5"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{copy.nav.search}</span>
            <kbd className="hidden items-center gap-0.5 rounded border border-border bg-[var(--surface-subtle)] px-1 py-0.5 font-mono text-[10px] sm:inline-flex">
              <Command className="h-2.5 w-2.5" />K
            </kbd>
          </button>
        </div>
      </div>

      {/* Mobile navigation strip (< sm) — clean single-tap access without overflow */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center gap-5 border-t border-border/70 px-4 py-2 sm:hidden"
      >
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'text-[13px] font-medium transition-colors',
              item.isActive
                ? 'text-[var(--signal)]'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  )
}
