import { Rss } from 'lucide-react'
import { SITE_PROFILE } from '@content/profile'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getCopy } from '@/lib/i18n'

export function Footer() {
  const { locale } = useAppPreferences()
  const copy = getCopy(locale)

  return (
    <footer className="mt-20 border-t border-border/80">
      <div className="mx-auto flex max-w-[1040px] flex-wrap items-center justify-between gap-3 px-4 py-7 text-[13px] text-muted-foreground sm:px-6">
        <span className="font-mono text-[12px]">
          © 2026 {copy.footer.copyright}
        </span>

        <div className="flex items-center gap-4">
          <a
            href={SITE_PROFILE.githubUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="transition-colors hover:text-foreground"
          >
            {copy.footer.github}
          </a>
          <a
            href={SITE_PROFILE.rssPath}
            className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
          >
            <Rss className="h-3.5 w-3.5" />
            <span>{copy.footer.rss}</span>
          </a>
        </div>
      </div>
    </footer>
  )
}
