import { useEffect, useMemo, useState } from 'react'
import { Link } from 'wouter'
import { motion } from 'motion/react'
import { ArrowUpRight, Rss } from 'lucide-react'
import { SITE_PROFILE } from '@content/profile'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getPosts, type PostCategory } from '@/lib/content'
import { getCopy } from '@/lib/i18n'
import { cn } from '@/lib/utils'

const CATEGORIES: PostCategory[] = ['all', 'systems', 'methodology', 'notes']

export function HomePage() {
  const { locale } = useAppPreferences()
  const copy = getCopy(locale)
  const posts = useMemo(() => getPosts(locale), [locale])
  const [category, setCategory] = useState<PostCategory>('all')

  useEffect(() => {
    document.title = SITE_PROFILE.name
  }, [])

  const categoryCounts = useMemo(() => {
    const counts: Record<PostCategory, number> = {
      all: posts.length,
      systems: 0,
      methodology: 0,
      notes: 0,
    }
    for (const post of posts) {
      counts[post.category] += 1
    }
    return counts
  }, [posts])

  const filteredPosts = useMemo(() => {
    if (category === 'all') return posts
    return posts.filter((p) => p.category === category)
  }, [posts, category])

  return (
    <motion.div
      initial={{ opacity: 0.96, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.14, ease: 'easeOut' }}
      className="mx-auto max-w-[740px] px-4 pt-12 pb-6 sm:px-6 sm:pt-16"
    >
      {/* Minimal Intro */}
      <section className="pb-10 sm:pb-12">
        <h1 className="text-[24px] font-semibold tracking-[-0.025em] text-foreground sm:text-[26px]">
          {SITE_PROFILE.name}
        </h1>
        <p className="mt-3.5 max-w-[62ch] text-[15.5px] leading-[1.8] text-muted-foreground">
          {SITE_PROFILE.intro[locale]}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13.5px] text-muted-foreground">
          <a
            href={SITE_PROFILE.githubUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
          >
            <span>{copy.home.githubLink}</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-65" />
          </a>
          <Link
            href="/about"
            className="transition-colors hover:text-foreground"
          >
            {copy.home.aboutLink}
          </Link>
          <a
            href={SITE_PROFILE.rssPath}
            className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
          >
            <Rss className="h-3.5 w-3.5 opacity-70" />
            <span>{copy.home.rssLink}</span>
          </a>
        </div>
      </section>

      {/* Category Filter Bar */}
      <section aria-label={copy.home.postsHeading}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3.5">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist">
            {CATEGORIES.map((cat) => {
              const isActive = category === cat
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setCategory(cat)}
                  className={cn(
                    'relative cursor-pointer rounded-md px-2.5 py-1 text-[13px] font-medium transition-colors',
                    isActive
                      ? 'text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="home-category-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 -z-10 rounded-md bg-secondary"
                    />
                  )}
                  <span>{copy.categories[cat]}</span>
                  <span className="ml-1 font-mono text-[11px] opacity-60">
                    {categoryCounts[cat]}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Post List */}
        {filteredPosts.length === 0 ? (
          <p className="py-12 text-[14.5px] text-muted-foreground">
            {copy.home.emptyCategory}
          </p>
        ) : (
          <ul className="divide-y divide-border/75">
            {filteredPosts.map((post) => (
              <li key={post.slug}>
                <Link
                  href={`/posts/${post.slug}`}
                  className="group block py-6 transition-colors sm:py-7"
                >
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[12px] text-muted-foreground">
                    <time dateTime={post.date}>{post.date}</time>
                    <span aria-hidden="true">·</span>
                    <span>{copy.categories[post.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.readingTime}</span>
                  </div>

                  <h2 className="mt-2 text-[18px] font-semibold leading-[1.42] tracking-[-0.015em] text-foreground transition-colors group-hover:text-[var(--signal)] sm:text-[19px]">
                    {post.title}
                  </h2>

                  <p className="mt-2 line-clamp-2 text-[14.5px] leading-[1.72] text-muted-foreground">
                    {post.summary}
                  </p>

                  {post.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      {post.tags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="rounded bg-[var(--surface-subtle)] px-2 py-0.5 text-[11.5px] text-muted-foreground"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </motion.div>
  )
}
