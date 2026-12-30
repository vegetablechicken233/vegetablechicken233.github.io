import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowUpRight, Check, Copy, Rss } from 'lucide-react'
import { SITE_PROFILE } from '@content/profile'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getCopy } from '@/lib/i18n'

export function AboutPage() {
  const { locale } = useAppPreferences()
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

  return (
    <motion.div
      initial={{ opacity: 0.96, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.14, ease: 'easeOut' }}
      className="mx-auto max-w-[700px] px-4 pt-12 pb-6 sm:px-6 sm:pt-16"
    >
      <header className="pb-8">
        <h1 className="text-[24px] font-semibold tracking-[-0.025em] text-foreground sm:text-[26px]">
          {copy.about.title}
        </h1>
      </header>

      {/* Bio */}
      <section className="space-y-4 text-[15.5px] leading-[1.82] text-[var(--prose-body)]">
        {SITE_PROFILE.about.paragraphs[locale].map((paragraph, idx) => (
          <p key={idx}>{paragraph}</p>
        ))}
      </section>

      {/* Focus Areas */}
      <section className="mt-12 border-t border-border pt-8">
        <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-foreground">
          {copy.about.focusHeading}
        </h2>
        <ul className="mt-4 list-disc space-y-2.5 pl-5 text-[15px] leading-[1.75] text-[var(--prose-body)] marker:text-muted-foreground">
          {SITE_PROFILE.about.focusAreas[locale].map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      </section>

      {/* Public Projects & External Writing */}
      <section className="mt-12 border-t border-border pt-8">
        <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-foreground">
          {copy.about.linksHeading}
        </h2>
        <ul className="mt-4 divide-y divide-border/75">
          {SITE_PROFILE.about.publicLinks.map((item) => (
            <li key={item.url}>
              <a
                href={item.url}
                target="_blank"
                rel="noreferrer noopener"
                className="group block py-4 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex items-center gap-1 text-[15px] font-medium text-foreground transition-colors group-hover:text-[var(--signal)]">
                    <span>{item.title[locale]}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                  <span className="shrink-0 font-mono text-[11.5px] text-muted-foreground">
                    {item.meta[locale]}
                  </span>
                </div>
                <p className="mt-1.5 text-[14px] leading-[1.68] text-muted-foreground">
                  {item.description[locale]}
                </p>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* Elsewhere */}
      <section className="mt-10 border-t border-border pt-8">
        <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-foreground">
          {copy.about.elsewhereHeading}
        </h2>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-[14px]">
          <a
            href={SITE_PROFILE.githubUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-foreground transition-colors hover:bg-secondary"
          >
            <span>GitHub (@{SITE_PROFILE.githubUsername})</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
          </a>

          <a
            href={SITE_PROFILE.rssPath}
            className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-foreground transition-colors hover:bg-secondary"
          >
            <Rss className="h-3.5 w-3.5 text-muted-foreground" />
            <span>RSS</span>
          </a>

          <button
            type="button"
            onClick={handleCopyUrl}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-foreground transition-colors hover:bg-secondary"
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
      </section>
    </motion.div>
  )
}
