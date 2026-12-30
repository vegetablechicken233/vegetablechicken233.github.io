import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'wouter'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Calendar,
  Clock,
  ExternalLink,
} from 'lucide-react'
import { SITE_PROFILE } from '@content/profile'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getAdjacentPosts, getPostBySlug } from '@/lib/content'
import { getCopy } from '@/lib/i18n'
import { ScrollProgress } from '@/components/atoms/motion-primitives/scroll-progress'
import { TextEffect } from '@/components/atoms/motion-primitives/text-effect'
import SpotlightCard from '@/components/atoms/reactbits/SpotlightCard'
import { MarkdownRenderer } from '@/components/MarkdownRenderer'
import { TableOfContents } from '@/components/TableOfContents'
import { ImageLightbox } from '@/components/ImageLightbox'
import { CrosshairMark } from '@/components/CrosshairMark'

export function PostPage() {
  const params = useParams<{ slug: string }>()
  const slug = params.slug ?? ''
  const { locale, theme } = useAppPreferences()
  const copy = getCopy(locale)

  const post = useMemo(() => getPostBySlug(slug, locale), [slug, locale])
  const { prev, next } = useMemo(
    () => getAdjacentPosts(slug, locale),
    [slug, locale]
  )

  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null)
  const [showBackTop, setShowBackTop] = useState(false)

  useEffect(() => {
    if (post) {
      document.title = `${post.title} · ${SITE_PROFILE.name}`
    } else {
      document.title = `${copy.post.notFoundTitle} · ${SITE_PROFILE.name}`
    }
  }, [post, copy.post.notFoundTitle])

  useEffect(() => {
    const onScroll = () => setShowBackTop(window.scrollY > 480)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleImageClick = useCallback((src: string, alt: string) => {
    setLightbox({ src, alt })
  }, [])

  const spotlightColor = theme === 'dark' ? '#E26541' : '#D14D28'

  if (!post) {
    return (
      <div className="mx-auto max-w-[1080px] px-4 py-20 sm:border-x sm:border-border/80 sm:px-8">
        <h1 className="text-[22px] font-semibold tracking-tight text-foreground">
          {copy.post.notFoundTitle}
        </h1>
        <p className="mt-3 text-[15px] text-muted-foreground">
          {copy.post.notFoundDesc}
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium text-[var(--signal)] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{copy.post.notFoundCta}</span>
        </Link>
      </div>
    )
  }

  return (
    <>
      {/* Top 2px terracotta reading progress filament */}
      <ScrollProgress
        className="fixed inset-x-0 top-0 z-50 h-[2px] bg-[var(--signal)]"
        springOptions={{ stiffness: 280, damping: 38, restDelta: 0.001 }}
      />

      {/* Note: no transform on ancestor so position: sticky TOC glides smoothly */}
      <div
        key={post.slug}
        className="mx-auto max-w-[1080px] sm:border-x sm:border-border/80"
      >
        {/* Editorial Article Header Banner */}
        <div className="relative border-b border-border/80 px-4 pt-9 pb-8 sm:px-8 sm:pt-12 sm:pb-10">
          {/* Breadcrumb */}
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-[12.5px] font-medium text-muted-foreground shadow-2xs transition-colors hover:border-border-strong hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{copy.post.backToList}</span>
            </Link>
            <span aria-hidden="true" className="text-border-strong">/</span>
            <span className="rounded-full border border-border bg-[var(--surface-subtle)] px-2.5 py-0.5 font-mono text-[11.5px] text-foreground/85">
              {copy.categories[post.category]}
            </span>
          </div>

          {/* Title with crisp TextEffect (fast subtle lift, zero washed-out grey frame) */}
          <div className="mt-6 max-w-[68ch]">
            <TextEffect
              as="h1"
              per="line"
              variants={{
                container: {
                  hidden: { opacity: 1 },
                  visible: { opacity: 1, transition: { staggerChildren: 0.04 } },
                },
                item: {
                  hidden: { opacity: 0.94, y: 4 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.16, ease: 'easeOut' } },
                },
              }}
              className="text-[26px] font-bold leading-[1.28] tracking-[-0.028em] text-foreground sm:text-[32px]"
            >
              {post.title}
            </TextEffect>
          </div>

          {post.subtitle && (
            <p className="mt-3.5 max-w-[64ch] text-[15.5px] leading-[1.72] text-muted-foreground sm:text-[16.5px]">
              {post.subtitle}
            </p>
          )}

          {/* Metadata Row */}
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[12px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 opacity-70" />
              <time dateTime={post.date}>{post.date}</time>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 opacity-70" />
              <span>{post.readingTime}</span>
            </span>
          </div>

          {/* Optional External References / Repo Card */}
          {post.externalLinks.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-border bg-card px-4 py-3 text-[13px] shadow-2xs">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                <ExternalLink className="h-3.5 w-3.5 text-[var(--signal)]" />
                <span>{copy.post.relatedLinks}</span>
              </span>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                {post.externalLinks.map((ref) => (
                  <a
                    key={ref.url}
                    href={ref.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="font-medium leading-relaxed text-[var(--signal)] underline decoration-[var(--signal)]/35 underline-offset-4 transition-colors hover:decoration-[var(--signal)]"
                  >
                    {ref.label}
                    <ArrowUpRight className="ml-0.5 inline-block h-3.5 w-3.5 align-[-2px]" />
                  </a>
                ))}
              </div>
            </div>
          )}

          <CrosshairMark className="absolute -bottom-[6px] -left-[6px] hidden sm:block" />
          <CrosshairMark className="absolute -right-[6px] -bottom-[6px] hidden sm:block" />
        </div>

        {/* Reading Body + Animated Sticky TOC */}
        <div className="px-4 py-8 sm:px-8 sm:py-10">
          <div className="flex items-stretch justify-center gap-12 xl:justify-between">
            {/* Main reading column (~68-72ch) */}
            <article className="min-w-0 w-full max-w-[70ch]">
              {/* Collapsible TOC for narrow viewports */}
              <TableOfContents headings={post.headings} variant="inline" />

              {/* Article Markdown Body */}
              <MarkdownRenderer
                content={post.body}
                onImageClick={handleImageClick}
              />

              {/* Tags Footer */}
              {post.tags.length > 0 && (
                <div className="mt-12 flex flex-wrap items-center gap-2 border-t border-border pt-6">
                  {post.tags.map((tag) => (
                    <Link
                      key={tag}
                      href={`/archive?tag=${encodeURIComponent(tag)}`}
                      className="rounded-lg border border-border bg-card px-2.5 py-1 text-[12px] text-muted-foreground shadow-2xs transition-colors hover:border-border-strong hover:text-foreground"
                    >
                      #{tag}
                    </Link>
                  ))}
                </div>
              )}

              {/* Previous / Next Post Navigation */}
              {(prev || next) && (
                <nav
                  aria-label="Post navigation"
                  className="mt-8 grid grid-cols-1 gap-3.5 border-t border-border pt-7 sm:grid-cols-2"
                >
                  {prev ? (
                    <Link href={`/posts/${prev.slug}`} className="group block h-full">
                      <SpotlightCard
                        theme={theme}
                        spotlightColor={spotlightColor}
                        intensity={0.1}
                        borderGlow={0.38}
                        className="flex h-full flex-col !rounded-xl !p-4"
                      >
                        <span className="inline-flex items-center gap-1 font-mono text-[11.5px] text-muted-foreground">
                          <ArrowLeft className="h-3 w-3 transition-transform group-hover:-translate-x-0.5" />
                          <span>{copy.post.prevPost}</span>
                        </span>
                        <span className="mt-1.5 text-[14.5px] font-medium leading-snug text-foreground transition-colors group-hover:text-[var(--signal)]">
                          {prev.title}
                        </span>
                      </SpotlightCard>
                    </Link>
                  ) : (
                    <div className="hidden sm:block" />
                  )}

                  {next && (
                    <Link href={`/posts/${next.slug}`} className="group block h-full">
                      <SpotlightCard
                        theme={theme}
                        spotlightColor={spotlightColor}
                        intensity={0.1}
                        borderGlow={0.38}
                        className="flex h-full flex-col items-start !rounded-xl !p-4 text-left sm:items-end sm:text-right"
                      >
                        <span className="inline-flex items-center gap-1 font-mono text-[11.5px] text-muted-foreground">
                          <span>{copy.post.nextPost}</span>
                          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                        </span>
                        <span className="mt-1.5 text-[14.5px] font-medium leading-snug text-foreground transition-colors group-hover:text-[var(--signal)]">
                          {next.title}
                        </span>
                      </SpotlightCard>
                    </Link>
                  )}
                </nav>
              )}
            </article>

            {/* Desktop animated sticky TOC sidebar */}
            <TableOfContents headings={post.headings} variant="sidebar" />
          </div>
        </div>
      </div>

      {/* Image Lightbox Modal */}
      <ImageLightbox
        src={lightbox?.src ?? null}
        alt={lightbox?.alt ?? ''}
        onClose={() => setLightbox(null)}
        closeLabel={copy.post.closeLightbox}
      />

      {/* Floating Spring Back-to-Top Button */}
      <AnimatePresence>
        {showBackTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label={copy.post.backToTop}
            title={copy.post.backToTop}
            className="fixed right-5 bottom-6 z-30 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border-strong bg-card/90 text-foreground shadow-lg backdrop-blur-md transition-colors hover:border-[var(--signal)] hover:text-[var(--signal)]"
          >
            <ArrowUp className="h-4 w-4" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  )
}
