import { useEffect, useMemo } from 'react'
import { Link, useParams } from 'wouter'
import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink } from 'lucide-react'
import { SITE_PROFILE } from '@content/profile'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getAdjacentPosts, getPostBySlug } from '@/lib/content'
import { getCopy } from '@/lib/i18n'
import { ScrollProgress } from '@/components/atoms/motion-primitives/scroll-progress'
import { MarkdownRenderer } from '@/components/MarkdownRenderer'
import { TableOfContents } from '@/components/TableOfContents'

export function PostPage() {
  const params = useParams<{ slug: string }>()
  const slug = params.slug ?? ''
  const { locale } = useAppPreferences()
  const copy = getCopy(locale)

  const post = useMemo(() => getPostBySlug(slug, locale), [slug, locale])
  const { prev, next } = useMemo(
    () => getAdjacentPosts(slug, locale),
    [slug, locale]
  )

  useEffect(() => {
    if (post) {
      document.title = `${post.title} · ${SITE_PROFILE.name}`
    } else {
      document.title = `${copy.post.notFoundTitle} · ${SITE_PROFILE.name}`
    }
  }, [post, copy.post.notFoundTitle])

  if (!post) {
    return (
      <div className="mx-auto max-w-[700px] px-4 py-20 sm:px-6">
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
      {/* Subtle 2px top reading progress bar */}
      <ScrollProgress
        className="fixed inset-x-0 top-0 z-50 h-[2px] bg-[var(--signal)]"
        springOptions={{ stiffness: 280, damping: 38, restDelta: 0.001 }}
      />

      <div
        key={post.slug}
        className="mx-auto max-w-[1040px] px-4 pt-10 pb-8 sm:px-6 sm:pt-14"
      >
        <div className="flex items-stretch justify-center gap-12 xl:justify-between">
          {/* Main reading column (~68-72ch) */}
          <article className="min-w-0 w-full max-w-[70ch]">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[13.5px] text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{copy.post.backToList}</span>
            </Link>

            <header className="mt-7 border-b border-border pb-7">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[12px] text-muted-foreground">
                <time dateTime={post.date}>{post.date}</time>
                <span aria-hidden="true">·</span>
                <span>{copy.categories[post.category]}</span>
                <span aria-hidden="true">·</span>
                <span>{post.readingTime}</span>
              </div>

              <h1 className="mt-3 text-[25px] font-bold leading-[1.3] tracking-[-0.025em] text-foreground sm:text-[31px]">
                {post.title}
              </h1>

              {post.subtitle && (
                <p className="mt-3 text-[15.5px] leading-[1.7] text-muted-foreground">
                  {post.subtitle}
                </p>
              )}

              {post.externalLinks.length > 0 && (
                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-border bg-[var(--surface-subtle)] px-3.5 py-2.5 text-[13px]">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                    <ExternalLink className="h-3 w-3" />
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
            </header>

            {/* Collapsible TOC for narrow viewports */}
            <div className="mt-7">
              <TableOfContents headings={post.headings} variant="inline" />
            </div>

            {/* Article Markdown Body */}
            <div className="mt-7">
              <MarkdownRenderer content={post.body} />
            </div>

            {/* Tags Footer */}
            {post.tags.length > 0 && (
              <div className="mt-12 flex flex-wrap items-center gap-2 border-t border-border pt-6">
                {post.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/archive?tag=${encodeURIComponent(tag)}`}
                    className="rounded-md border border-border bg-[var(--surface-subtle)] px-2.5 py-1 text-[12px] text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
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
                className="mt-8 grid grid-cols-1 gap-3 border-t border-border pt-7 sm:grid-cols-2"
              >
                {prev ? (
                  <Link
                    href={`/posts/${prev.slug}`}
                    className="group flex flex-col rounded-lg border border-border p-4 transition-colors hover:border-border-strong hover:bg-[var(--surface-subtle)]"
                  >
                    <span className="inline-flex items-center gap-1 font-mono text-[11.5px] text-muted-foreground">
                      <ArrowLeft className="h-3 w-3" />
                      <span>{copy.post.prevPost}</span>
                    </span>
                    <span className="mt-1.5 text-[14.5px] font-medium leading-snug text-foreground transition-colors group-hover:text-[var(--signal)]">
                      {prev.title}
                    </span>
                  </Link>
                ) : (
                  <div className="hidden sm:block" />
                )}

                {next && (
                  <Link
                    href={`/posts/${next.slug}`}
                    className="group flex flex-col items-start rounded-lg border border-border p-4 text-left transition-colors hover:border-border-strong hover:bg-[var(--surface-subtle)] sm:items-end sm:text-right"
                  >
                    <span className="inline-flex items-center gap-1 font-mono text-[11.5px] text-muted-foreground">
                      <span>{copy.post.nextPost}</span>
                      <ArrowRight className="h-3 w-3" />
                    </span>
                    <span className="mt-1.5 text-[14.5px] font-medium leading-snug text-foreground transition-colors group-hover:text-[var(--signal)]">
                      {next.title}
                    </span>
                  </Link>
                )}
              </nav>
            )}
          </article>

          {/* Desktop sticky TOC sidebar */}
          <TableOfContents headings={post.headings} variant="sidebar" />
        </div>
      </div>
    </>
  )
}
