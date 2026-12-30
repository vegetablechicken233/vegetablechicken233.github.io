import { ArrowUpRight, Rss } from 'lucide-react'
import { SITE_PROFILE } from '@content/profile'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getCopy } from '@/lib/i18n'
import { CrosshairMark } from '@/components/CrosshairMark'

export function Footer() {
  const { locale } = useAppPreferences()
  const copy = getCopy(locale)

  return (
    <footer className="border-t border-border/80">
      <div className="relative mx-auto flex max-w-[1080px] flex-wrap items-center justify-between gap-3 px-4 py-7 text-[13px] text-muted-foreground sm:border-x sm:border-border/80 sm:px-8">
        <CrosshairMark className="absolute -top-[6px] -left-[6px] hidden sm:block" />
        <CrosshairMark className="absolute -top-[6px] -right-[6px] hidden sm:block" />

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-mono text-[12px] text-foreground/85">
            © 2026 {copy.footer.copyright}
          </span>
          <span aria-hidden="true" className="text-border-strong">·</span>
          <span className="text-[12.5px] text-muted-foreground">
            {copy.footer.note}
          </span>
        </div>

        <div className="flex items-center gap-4 text-[12.5px]">
          <a
            href={SITE_PROFILE.githubUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
          >
            <span>{copy.footer.github}</span>
            <ArrowUpRight className="h-3 w-3 opacity-60" />
          </a>
          <a
            href={SITE_PROFILE.rssPath}
            className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
          >
            <Rss className="h-3 w-3 opacity-70" />
            <span>{copy.footer.rss}</span>
          </a>
        </div>
      </div>
    </footer>
  )
}
