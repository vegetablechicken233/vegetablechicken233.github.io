import { useEffect, useMemo } from 'react'
import { Link, useLocation, useSearch } from 'wouter'
import { motion } from 'motion/react'
import { X } from 'lucide-react'
import { SITE_PROFILE } from '@content/profile'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { formatShortDate, getAllTags, getPosts, type BlogPost } from '@/lib/content'
import { getCopy } from '@/lib/i18n'
import { cn } from '@/lib/utils'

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
    <motion.div
      initial={{ opacity: 0.96, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.14, ease: 'easeOut' }}
      className="mx-auto max-w-[740px] px-4 pt-12 pb-6 sm:px-6 sm:pt-16"
    >
      <header className="pb-8">
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="text-[24px] font-semibold tracking-[-0.025em] text-foreground sm:text-[26px]">
            {copy.archive.title}
          </h1>
          <span className="font-mono text-[12.5px] text-muted-foreground">
            {copy.archive.totalPosts(filteredPosts.length)}
          </span>
        </div>
        <p className="mt-2.5 text-[15px] text-muted-foreground">
          {copy.archive.subtitle}
        </p>

        {/* Tag Filter Cloud */}
        <div className="mt-6 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => selectTag('')}
            className={cn(
              'cursor-pointer rounded-md border px-2.5 py-0.5 text-[11.5px] font-medium transition-colors',
              !activeTag
                ? 'border-foreground bg-foreground text-background'
                : 'border-border bg-transparent text-foreground/75 hover:border-border-strong hover:text-foreground'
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
                  'inline-flex cursor-pointer items-center gap-1 rounded-md border px-2.5 py-0.5 text-[11.5px] transition-colors',
                  isSelected
                    ? 'border-[var(--signal)] bg-[var(--signal-soft)] font-medium text-[var(--signal)]'
                    : 'border-border bg-[var(--surface-subtle)] text-foreground/75 hover:border-border-strong hover:text-foreground'
                )}
              >
                <span>{tag}</span>
                <span className="font-mono text-[10px] text-muted-foreground">{count}</span>
                {isSelected && <X className="ml-0.5 h-3 w-3" />}
              </button>
            )
          })}
        </div>
      </header>

      {/* Year-grouped timeline */}
      {groupedByYear.length === 0 ? (
        <div className="border-t border-border py-12 text-[14.5px] text-muted-foreground">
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
        <div className="space-y-10 border-t border-border pt-8">
          {groupedByYear.map(([year, yearPosts]) => (
            <section key={year}>
              <h2 className="mb-4 font-mono text-[14px] font-semibold text-muted-foreground">
                {year}
              </h2>
              <ul className="divide-y divide-border/70">
                {yearPosts.map((post) => (
                  <li key={post.slug}>
                    <Link
                      href={`/posts/${post.slug}`}
                      className="group flex flex-col gap-1 py-3.5 transition-colors sm:flex-row sm:items-baseline sm:gap-5"
                    >
                      <time
                        dateTime={post.date}
                        className="w-16 shrink-0 font-mono text-[12.5px] text-muted-foreground"
                      >
                        {formatShortDate(post.date, locale)}
                      </time>

                      <span className="min-w-0 flex-1 text-[15.5px] font-medium text-foreground transition-colors group-hover:text-[var(--signal)]">
                        {post.title}
                      </span>

                      <span className="shrink-0 font-mono text-[11.5px] text-muted-foreground">
                        {copy.categories[post.category]}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </motion.div>
  )
}
