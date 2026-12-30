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
    <header className="sticky top-0 z-40 border-b border-border/85 bg-background/78 backdrop-blur-xl">
      <div className="mx-auto flex h-15 max-w-[1080px] items-center justify-between gap-3 px-4 sm:border-x sm:border-border/80 sm:px-6">
        {/* Left: Crisp Geometric Emblem + Wordmark */}
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 text-foreground"
        >
          <span className="relative flex h-6 w-6 items-center justify-center rounded-[7px] border border-border-strong bg-card font-mono text-[11px] font-semibold text-foreground shadow-xs transition-colors group-hover:border-[var(--signal)]">
            X
            <span className="absolute right-0.5 bottom-0.5 h-1 w-1 rounded-full bg-[var(--signal)]" />
          </span>
          <span className="text-[14.5px] font-semibold tracking-[-0.02em] transition-colors group-hover:text-foreground/80">
            {SITE_PROFILE.name}
          </span>
        </Link>

        {/* Center: Floating Capsule Navigation with Spring Pill */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-0.5 rounded-full border border-border bg-[var(--surface-subtle)]/90 p-1 sm:flex"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'relative rounded-full px-3.5 py-1 text-[13px] font-medium transition-colors',
                item.isActive
                  ? 'text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {item.isActive && (
                <motion.span
                  layoutId="nav-active-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                  className="absolute inset-0 -z-10 rounded-full border border-border/80 bg-card shadow-xs"
                />
              )}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Right: Tactile Controls */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={copy.nav.switchLang}
            title={copy.nav.switchLang}
            className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-border bg-card px-2.5 font-mono text-[11.5px] font-medium text-muted-foreground shadow-2xs transition-all hover:border-border-strong hover:text-foreground active:scale-[0.97]"
          >
            {locale === 'zh' ? 'EN' : '中文'}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? copy.nav.switchToDark : copy.nav.switchToLight}
            title={theme === 'light' ? copy.nav.switchToDark : copy.nav.switchToLight}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-card text-muted-foreground shadow-2xs transition-all hover:border-border-strong hover:text-foreground active:scale-[0.96]"
          >
            <motion.span
              key={theme}
              initial={{ rotate: -25, opacity: 0.7 }}
              animate={{ rotate: 0, opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="flex items-center justify-center"
            >
              {theme === 'light' ? (
                <Moon className="h-3.5 w-3.5" />
              ) : (
                <Sun className="h-3.5 w-3.5 text-[var(--signal)]" />
              )}
            </motion.span>
          </button>

          <button
            type="button"
            onClick={onOpenCommand}
            aria-label={copy.nav.search}
            title={`${copy.nav.search} (⌘K)`}
            className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-2.5 text-[12px] text-muted-foreground shadow-2xs transition-all hover:border-border-strong hover:text-foreground active:scale-[0.98]"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{copy.nav.search}</span>
            <kbd className="hidden items-center gap-0.5 rounded border border-border bg-[var(--surface-subtle)] px-1.5 py-0.5 font-mono text-[10px] sm:inline-flex">
              <Command className="h-2.5 w-2.5" />K
            </kbd>
          </button>
        </div>
      </div>

      {/* Mobile navigation strip (< sm) */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center gap-1.5 border-t border-border/75 bg-background/95 px-4 py-2 sm:hidden"
      >
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'rounded-full px-3 py-1 text-[12.5px] font-medium transition-colors',
              item.isActive
                ? 'border border-border bg-card text-foreground shadow-2xs'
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
