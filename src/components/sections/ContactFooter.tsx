import { ArrowUp, Check, Command, Copy, Github, Globe, Terminal } from 'lucide-react'
import { SITE_PROFILE } from '@content/profile'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getCopy } from '@/lib/i18n'

interface ContactFooterProps {
  copied: boolean
  onCopySiteUrl: () => void
  onOpenCommand: () => void
}

export function ContactFooter({ copied, onCopySiteUrl, onOpenCommand }: ContactFooterProps) {
  const { locale } = useAppPreferences()
  const copy = getCopy(locale)

  return (
    <footer id="contact" className="relative scroll-mt-16 pt-14 pb-12 sm:pt-20 sm:pb-14">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        {/* Clean Editorial Closing Block */}
        <div className="hardware-bezel relative overflow-hidden rounded-xl border border-border-strong bg-[#1F2126] p-7 text-[#ECEAE4] sm:p-11 dark:bg-[#1A1C21]">
          <div aria-hidden="true" className="absolute inset-y-0 left-0 w-[3px] bg-[var(--signal)]" />

          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl pl-2">
              <div className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#DF6E4B] uppercase">
                {SITE_PROFILE.contact.eyebrow[locale]}
              </div>
              <h2 className="mt-2.5 text-[25px] leading-[1.24] font-bold tracking-[-0.03em] text-[#F5F4F0] sm:text-[32px]">
                {SITE_PROFILE.contact.title[locale]}
              </h2>
              <p className="mt-3 text-[14.5px] leading-relaxed text-[#A9ACB6]">
                {SITE_PROFILE.contact.description[locale]}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-5 font-mono text-[12px] text-[#9A9CA6]">
                <span className="inline-flex items-center gap-1.5">
                  <Terminal className="h-3.5 w-3.5 text-[#DF6E4B]" />
                  {SITE_PROFILE.location[locale]}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-[#3CA886]" />
                  {SITE_PROFILE.siteUrl.replace(/^https?:\/\//, '')}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pl-2 lg:pl-0">
              <a
                href={SITE_PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex h-11 items-center gap-2 rounded-[7px] border border-[#D8D5CC] bg-[#FCFBF8] px-5 text-[13.5px] font-semibold text-[#18191C] shadow-[0_2px_0_0_rgba(0,0,0,0.4)] transition-all hover:bg-white active:translate-y-0.5"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#CC4E2A]" />
                <Github className="h-4 w-4" />
                <span>{SITE_PROFILE.contact.githubCta[locale]}</span>
              </a>

              <button
                type="button"
                onClick={onCopySiteUrl}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-[7px] border border-white/18 bg-white/8 px-5 text-[13.5px] font-semibold text-[#ECEAE4] transition-colors hover:bg-white/14"
              >
                {copied ? <Check className="h-4 w-4 text-[#3CA886]" /> : <Copy className="h-4 w-4" />}
                <span>
                  {copied
                    ? SITE_PROFILE.contact.copiedNotice[locale]
                    : SITE_PROFILE.contact.copySiteCta[locale]}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenCommand}
                aria-label="Open command palette"
                className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-[7px] border border-white/15 bg-transparent px-4 font-mono text-[12px] text-[#C5C7D0] transition-colors hover:bg-white/10 hover:text-white"
              >
                <Command className="h-3.5 w-3.5" />
                <span>K</span>
              </button>
            </div>
          </div>
        </div>

        {/* Colophon Bar */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-border pt-6 text-[12px] text-muted-foreground sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div>
              © {new Date().getFullYear()} {SITE_PROFILE.name} ({SITE_PROFILE.handle}) ·{' '}
              {copy.footer.builtWith}
            </div>
            <div className="font-mono text-[11px] text-muted-foreground/80">
              {copy.footer.editHint}
            </div>
          </div>

          <a
            href="#hero"
            className="keycap-secondary inline-flex h-8 items-center gap-1.5 rounded-[6px] px-3 text-[12px] font-medium"
          >
            <ArrowUp className="h-3.5 w-3.5 text-[var(--signal)]" />
            <span>{copy.footer.backToTop}</span>
          </a>
        </div>
      </div>
    </footer>
  )
}
