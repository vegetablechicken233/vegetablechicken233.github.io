import { useEffect, useState } from 'react'
import {
  ArrowUpRight,
  BookOpen,
  Check,
  Compass,
  Copy,
  Layers,
  Rss,
  Terminal,
} from 'lucide-react'
import { SITE_PROFILE } from '@content/profile'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getCopy } from '@/lib/i18n'
import { CrosshairMark } from '@/components/CrosshairMark'
import SpotlightCard from '@/components/atoms/reactbits/SpotlightCard'

export function AboutPage() {
  const { locale, theme } = useAppPreferences()
  const copy = getCopy(locale)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    document.title = `${copy.about.title} · ${SITE_PROFILE.name}`
  }, [copy.about.title])

  const handleCopyUrl = () => {
    navigator.clipboard?.writeText(SITE_PROFILE.siteUrl).catch(() => {})
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  const spotlightColor = theme === 'dark' ? '#E26541' : '#D14D28'

  return (
    <div className="mx-auto max-w-[1080px] sm:border-x sm:border-border/80">
      {/* Header */}
      <header className="relative border-b border-border/80 px-4 py-10 sm:px-8 sm:py-12">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground shadow-2xs">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--signal)]" />
          <span>{copy.about.eyebrow}</span>
        </div>

        <h1 className="mt-4 text-[28px] font-semibold tracking-[-0.03em] text-foreground sm:text-[32px]">
          {copy.about.title}
        </h1>

        <CrosshairMark className="absolute -bottom-[6px] -left-[6px] hidden sm:block" />
        <CrosshairMark className="absolute -right-[6px] -bottom-[6px] hidden sm:block" />
      </header>

      {/* Restrained Bento Grid */}
      <div className="grid grid-cols-1 gap-5 px-4 py-8 sm:px-8 sm:py-10 lg:grid-cols-12">
        {/* Card 1: Personal Bio */}
        <SpotlightCard
          theme={theme}
          spotlightColor={spotlightColor}
          intensity={0.1}
          borderGlow={0.38}
          className="!rounded-2xl !p-6 sm:!p-7 lg:col-span-7"
        >
          <div className="flex items-center gap-2 font-mono text-[11.5px] text-muted-foreground">
            <BookOpen className="h-3.5 w-3.5 text-[var(--signal)]" />
            <span>{copy.about.bioCardLabel}</span>
          </div>

          <div className="mt-4 space-y-4 text-[15px] leading-[1.82] text-[var(--prose-body)]">
            {SITE_PROFILE.about.paragraphs[locale].map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </SpotlightCard>

        {/* Card 2: Focus Topics */}
        <SpotlightCard
          theme={theme}
          spotlightColor={spotlightColor}
          intensity={0.1}
          borderGlow={0.38}
          className="!rounded-2xl !p-6 sm:!p-7 lg:col-span-5"
        >
          <div className="flex items-center gap-2 font-mono text-[11.5px] text-muted-foreground">
            <Compass className="h-3.5 w-3.5 text-[var(--signal)]" />
            <span>{copy.about.focusHeading}</span>
          </div>

          <ul className="mt-4 space-y-3 text-[14px] leading-[1.7] text-[var(--prose-body)]">
            {SITE_PROFILE.about.focusAreas[locale].map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 rounded-xl border border-border/75 bg-[var(--surface-subtle)]/70 px-3.5 py-2.5"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--signal)]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </SpotlightCard>

        {/* Card 3: Public Repositories & External Writing */}
        <SpotlightCard
          theme={theme}
          spotlightColor={spotlightColor}
          intensity={0.1}
          borderGlow={0.38}
          className="!rounded-2xl !p-6 sm:!p-7 lg:col-span-8"
        >
          <div className="flex items-center gap-2 font-mono text-[11.5px] text-muted-foreground">
            <Layers className="h-3.5 w-3.5 text-[var(--signal)]" />
            <span>{copy.about.linksHeading}</span>
          </div>

          <ul className="mt-4 divide-y divide-border/75">
            {SITE_PROFILE.about.publicLinks.map((item) => (
              <li key={item.url}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="group block py-4 first:pt-2 last:pb-1 transition-colors"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[15px] font-medium text-foreground transition-colors group-hover:text-[var(--signal)]">
                      <span>{item.title[locale]}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                    <span className="rounded-md border border-border/80 bg-[var(--surface-subtle)] px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {item.meta[locale]}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13.5px] leading-[1.68] text-muted-foreground">
                    {item.description[locale]}
                  </p>
                </a>
              </li>
            ))}
          </ul>
        </SpotlightCard>

        {/* Card 4: Colophon & Quick Links */}
        <SpotlightCard
          theme={theme}
          spotlightColor={spotlightColor}
          intensity={0.1}
          borderGlow={0.38}
          className="flex flex-col justify-between !rounded-2xl !p-6 sm:!p-7 lg:col-span-4"
        >
          <div>
            <div className="flex items-center gap-2 font-mono text-[11.5px] text-muted-foreground">
              <Terminal className="h-3.5 w-3.5 text-[var(--signal)]" />
              <span>{copy.about.colophonHeading}</span>
            </div>

            <p className="mt-4 text-[13.5px] leading-[1.78] text-muted-foreground">
              {copy.about.colophonDesc}
            </p>
          </div>

          <div className="mt-6 space-y-2 border-t border-border/80 pt-5">
            <a
              href={SITE_PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="flex w-full items-center justify-between rounded-lg border border-border bg-[var(--surface-subtle)]/70 px-3 py-2 text-[13px] font-medium text-foreground transition-colors hover:border-border-strong hover:bg-secondary"
            >
              <span>GitHub (@{SITE_PROFILE.githubUsername})</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
            </a>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={SITE_PROFILE.rssPath}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-border bg-[var(--surface-subtle)]/70 px-3 py-2 text-[13px] font-medium text-foreground transition-colors hover:border-border-strong hover:bg-secondary"
              >
                <Rss className="h-3.5 w-3.5 text-muted-foreground" />
                <span>RSS</span>
              </a>

              <button
                type="button"
                onClick={handleCopyUrl}
                className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-border bg-[var(--surface-subtle)]/70 px-3 py-2 text-[13px] font-medium text-foreground transition-colors hover:border-border-strong hover:bg-secondary"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--signal)]" />
                    <span>{copy.about.copiedUrl}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                    <span>{copy.about.copyUrl}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </SpotlightCard>
      </div>
    </div>
  )
}
