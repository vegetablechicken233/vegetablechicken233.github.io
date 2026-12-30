import { useEffect, useMemo } from 'react'
import { Link, useLocation, useSearch } from 'wouter'
import { LayoutGroup, motion } from 'motion/react'
import { ArrowRight, X } from 'lucide-react'
import { SITE_PROFILE } from '@content/profile'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { formatShortDate, getAllTags, getPosts, type BlogPost } from '@/lib/content'
import { getCopy } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { CrosshairMark } from '@/components/CrosshairMark'

export function ArchivePage() {
  const { locale } = useAppPreferences()
  const copy = getCopy(locale)
  const [, setLocation] = useLocation()
  const searchString = useSearch()

  const activeTag = useMemo(() => {
    const params = new URLSearchParams(searchString)
    return params.get('tag') || ''
  }, [searchString])

  const posts = useMemo(() => getPosts(locale), [locale])
  const allTags = useMemo(() => getAllTags(locale), [locale])

  useEffect(() => {
    document.title = `${copy.archive.title} · ${SITE_PROFILE.name}`
  }, [copy.archive.title])

  const filteredPosts = useMemo(() => {
    if (!activeTag) return posts
    return posts.filter((p) => p.tags.includes(activeTag))
  }, [posts, activeTag])

  const groupedByYear = useMemo(() => {
    const map = new Map<string, BlogPost[]>()
    for (const post of filteredPosts) {
      const list = map.get(post.year) ?? []
      list.push(post)
      map.set(post.year, list)
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]))
  }, [filteredPosts])

  const selectTag = (tag: string) => {
    if (!tag || tag === activeTag) {
      setLocation('/archive')
    } else {
      setLocation(`/archive?tag=${encodeURIComponent(tag)}`)
    }
  }

  return (
    <div className="mx-auto max-w-[1080px] sm:border-x sm:border-border/80">
      {/* Header & Animated Tag Cloud */}
      <header className="relative border-b border-border/80 px-4 py-10 sm:px-8 sm:py-12">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground shadow-2xs">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--signal)]" />
          <span>{copy.archive.eyebrow}</span>
        </div>

        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <h1 className="text-[28px] font-semibold tracking-[-0.03em] text-foreground sm:text-[32px]">
              {copy.archive.title}
            </h1>
            <p className="mt-2 text-[15px] text-muted-foreground">
              {copy.archive.subtitle}
            </p>
          </div>

          <span className="rounded-lg border border-border bg-card px-3 py-1 font-mono text-[12px] text-muted-foreground shadow-2xs">
            {copy.archive.totalPosts(filteredPosts.length)}
          </span>
        </div>

        {/* Interactive Tag Cloud */}
        <div className="mt-6 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => selectTag('')}
            className={cn(
              'cursor-pointer rounded-lg border px-2.5 py-1 text-[12px] font-medium transition-all',
              !activeTag
                ? 'border-foreground bg-foreground text-background shadow-2xs'
                : 'border-border bg-card text-foreground/75 hover:border-border-strong hover:text-foreground'
            )}
          >
            {copy.archive.allTags}
          </button>

          {allTags.map(({ tag, count }) => {
            const isSelected = activeTag === tag
            return (
              <button
                key={tag}
                type="button"
                onClick={() => selectTag(tag)}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[12px] transition-all',
                  isSelected
                    ? 'border-[var(--signal)] bg-[var(--signal-soft)] font-medium text-[var(--signal)]'
                    : 'border-border bg-card text-foreground/75 hover:border-border-strong hover:text-foreground'
                )}
              >
                <span>{tag}</span>
                <span className="font-mono text-[10.5px] text-muted-foreground">
                  {count}
                </span>
                {isSelected && <X className="h-3 w-3" />}
              </button>
            )
          })}
        </div>

        <CrosshairMark className="absolute -bottom-[6px] -left-[6px] hidden sm:block" />
        <CrosshairMark className="absolute -right-[6px] -bottom-[6px] hidden sm:block" />
      </header>

      {/* Year-grouped Modern Timeline */}
      <div className="px-4 py-8 sm:px-8 sm:py-10">
        {groupedByYear.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-8 text-[14.5px] text-muted-foreground">
            <p>{copy.archive.emptyTag}</p>
            <button
              type="button"
              onClick={() => selectTag('')}
              className="mt-3 cursor-pointer text-[13.5px] font-medium text-[var(--signal)] hover:underline"
            >
              {copy.archive.clearFilter}
            </button>
          </div>
        ) : (
          <LayoutGroup>
            <div className="space-y-10">
              {groupedByYear.map(([year, yearPosts]) => (
                <section key={year}>
                  <div className="mb-3.5 flex items-center gap-3">
                    <h2 className="font-mono text-[15px] font-semibold tracking-tight text-foreground">
                      {year}
                    </h2>
                    <span className="h-px flex-1 bg-border/80" />
                    <span className="font-mono text-[11.5px] text-muted-foreground">
                      {yearPosts.length}
                    </span>
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs">
                    <ul className="divide-y divide-border/75">
                      {yearPosts.map((post) => (
                        <motion.li
                          key={post.slug}
                          layout
                          transition={{ duration: 0.2, ease: 'easeOut' }}
                        >
                          <Link
                            href={`/posts/${post.slug}`}
                            className="group flex flex-col gap-1.5 px-5 py-4 transition-colors hover:bg-[var(--surface-subtle)]/80 sm:flex-row sm:items-center sm:gap-5 sm:px-6"
                          >
                            <time
                              dateTime={post.date}
                              className="w-16 shrink-0 font-mono text-[12.5px] text-muted-foreground tabular-nums"
                            >
                              {formatShortDate(post.date, locale)}
                            </time>

                            <span className="min-w-0 flex-1 text-[15.5px] font-medium text-foreground transition-colors group-hover:text-[var(--signal)]">
                              {post.title}
                            </span>

                            <div className="flex shrink-0 items-center gap-3">
                              <span className="rounded-md border border-border/80 bg-[var(--surface-subtle)] px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                                {copy.categories[post.category]}
                              </span>
                              <ArrowRight className="hidden h-3.5 w-3.5 text-muted-foreground/50 transition-all duration-200 group-hover:translate-x-1 group-hover:text-[var(--signal)] sm:block" />
                            </div>
                          </Link>
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                </section>
              ))}
            </div>
          </LayoutGroup>
        )}
      </div>
    </div>
  )
}
