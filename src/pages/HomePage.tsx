import { useEffect, useMemo, useState } from 'react'
import { Link } from 'wouter'
import { LayoutGroup, motion } from 'motion/react'
import {
  ArrowRight,
  ArrowUpRight,
  LayoutGrid,
  List as ListIcon,
  Rss,
  Search,
} from 'lucide-react'
import { SITE_PROFILE } from '@content/profile'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getPosts, type BlogPost, type PostCategory } from '@/lib/content'
import { getCopy } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { CrosshairMark } from '@/components/CrosshairMark'
import SpotlightCard from '@/components/atoms/reactbits/SpotlightCard'
import { BorderBeam } from '@/components/atoms/magicui/border-beam'
import { Magnetic } from '@/components/atoms/motion-primitives/magnetic'

const CATEGORIES: PostCategory[] = ['all', 'systems', 'methodology', 'notes']

interface HomePageProps {
  onOpenCommand: () => void
}

export function HomePage({ onOpenCommand }: HomePageProps) {
  const { locale, theme } = useAppPreferences()
  const copy = getCopy(locale)
  const posts = useMemo(() => getPosts(locale), [locale])
  const [category, setCategory] = useState<PostCategory>('all')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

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

  const visibleCategories = useMemo(
    () => CATEGORIES.filter((cat) => cat === 'all' || categoryCounts[cat] > 0),
    [categoryCounts]
  )

  const filteredPosts = useMemo(() => {
    if (category === 'all') return posts
    return posts.filter((p) => p.category === category)
  }, [posts, category])

  // Featured editorial card shown when the lead featured post is in the active set and view is Grid
  const featuredPost: BlogPost | null = useMemo(() => {
    if (viewMode !== 'grid') return null
    const lead = filteredPosts.find((p) => p.slug === 'ai-native-sdlc')
    return lead ?? null
  }, [filteredPosts, viewMode])

  const gridPosts = useMemo(() => {
    if (!featuredPost) return filteredPosts
    return filteredPosts.filter((p) => p.slug !== featuredPost.slug)
  }, [filteredPosts, featuredPost])

  const spotlightColor = theme === 'dark' ? '#E26541' : '#D14D28'

  return (
    <div className="mx-auto max-w-[1080px] sm:border-x sm:border-border/80">
      {/* Compact Architectural Masthead */}
      <section className="relative overflow-hidden border-b border-border/80 px-4 py-10 sm:px-8 sm:py-12">
        {/* Subtle top-right architectural dot matrix */}
        <div
          aria-hidden="true"
          className="dot-grid-bg pointer-events-none absolute top-0 right-0 h-44 w-64 opacity-70 [mask-image:radial-gradient(ellipse_at_top_right,#000_25%,transparent_75%)]"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[60ch]">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground shadow-2xs">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--signal)]" />
              <span>{copy.home.eyebrow}</span>
            </div>

            <h1 className="mt-4 text-[28px] font-semibold tracking-[-0.03em] text-foreground sm:text-[34px]">
              {SITE_PROFILE.name}
            </h1>

            <p className="mt-3 text-[15px] leading-[1.8] text-muted-foreground sm:text-[15.5px]">
              {SITE_PROFILE.intro[locale]}
            </p>
          </div>

          {/* Right/Bottom Lightweight Action Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <Magnetic intensity={0.18} range={70}>
              <a
                href={SITE_PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex h-8.5 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-[13px] font-medium text-foreground shadow-2xs transition-colors hover:border-border-strong hover:bg-secondary"
              >
                <span>{copy.home.githubLink}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
              </a>
            </Magnetic>

            <Magnetic intensity={0.18} range={70}>
              <Link
                href="/about"
                className="inline-flex h-8.5 items-center rounded-lg border border-border bg-card px-3 text-[13px] font-medium text-foreground shadow-2xs transition-colors hover:border-border-strong hover:bg-secondary"
              >
                {copy.home.aboutLink}
              </Link>
            </Magnetic>

            <Magnetic intensity={0.18} range={70}>
              <a
                href={SITE_PROFILE.rssPath}
                className="inline-flex h-8.5 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-[13px] text-muted-foreground shadow-2xs transition-colors hover:border-border-strong hover:text-foreground"
              >
                <Rss className="h-3.5 w-3.5" />
                <span>{copy.home.rssLink}</span>
              </a>
            </Magnetic>

            <button
              type="button"
              onClick={onOpenCommand}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-[var(--surface-subtle)] px-3 text-[13px] text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
            >
              <Search className="h-3.5 w-3.5" />
              <span>{copy.home.searchLink}</span>
            </button>
          </div>
        </div>

        <CrosshairMark className="absolute -bottom-[6px] -left-[6px] hidden sm:block" />
        <CrosshairMark className="absolute -right-[6px] -bottom-[6px] hidden sm:block" />
      </section>

      {/* Main Content Area */}
      <div className="px-4 py-8 sm:px-8 sm:py-10">
        {/* Filter Bar + View Mode Switcher */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <div
            className="flex flex-wrap items-center gap-1 rounded-xl border border-border bg-[var(--surface-subtle)]/90 p-1"
            role="tablist"
            aria-label={copy.home.postsHeading}
          >
            {visibleCategories.map((cat) => {
              const isActive = category === cat
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setCategory(cat)}
                  className={cn(
                    'relative cursor-pointer rounded-lg px-2.5 py-1 text-[13px] font-medium transition-colors sm:px-3',
                    isActive
                      ? 'text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="home-category-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 -z-10 rounded-lg border border-border/80 bg-card shadow-2xs"
                    />
                  )}
                  <span>{copy.categories[cat]}</span>
                  <span className="ml-1.5 font-mono text-[11px] opacity-60">
                    {categoryCounts[cat]}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Grid / List Segmented Toggle */}
          <div className="inline-flex items-center gap-0.5 rounded-xl border border-border bg-[var(--surface-subtle)]/90 p-1">
            {(
              [
                { id: 'grid', label: copy.home.viewGrid, Icon: LayoutGrid },
                { id: 'list', label: copy.home.viewList, Icon: ListIcon },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = viewMode === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setViewMode(id)}
                  aria-pressed={active}
                  className={cn(
                    'relative inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-[12.5px] font-medium transition-colors',
                    active
                      ? 'text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="home-view-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 -z-10 rounded-lg border border-border/80 bg-card shadow-2xs"
                    />
                  )}
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Featured Editorial Card (2-column showcase with real diagram + BorderBeam + Spotlight) */}
        {featuredPost && (
          <div className="mb-7">
            <Link href={`/posts/${featuredPost.slug}`} className="group block">
              <SpotlightCard
                theme={theme}
                spotlightColor={spotlightColor}
                intensity={0.14}
                borderGlow={0.45}
                spotlightSize={360}
                className="!rounded-2xl !p-0 transition-transform duration-300 ease-out hover:-translate-y-0.5"
              >
                <BorderBeam
                  size={180}
                  duration={14}
                  borderWidth={1}
                  colorFrom={theme === 'dark' ? '#E26541' : '#D14D28'}
                  colorTo={theme === 'dark' ? '#F3B49E' : '#F0A98E'}
                />

                <div className="grid grid-cols-1 lg:grid-cols-12">
                  {/* Left editorial column */}
                  <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11.5px]">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--signal-soft)] px-2.5 py-0.5 font-medium text-[var(--signal)]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[var(--signal)]" />
                          {copy.home.featuredBadge}
                        </span>
                        <span className="text-muted-foreground">
                          {copy.categories[featuredPost.category]}
                        </span>
                        <span aria-hidden="true" className="text-border-strong">·</span>
                        <time dateTime={featuredPost.date} className="text-muted-foreground">
                          {featuredPost.date}
                        </time>
                        <span aria-hidden="true" className="text-border-strong">·</span>
                        <span className="text-muted-foreground">{featuredPost.readingTime}</span>
                      </div>

                      <h2 className="mt-4 text-[21px] font-semibold leading-[1.35] tracking-[-0.02em] text-foreground transition-colors group-hover:text-[var(--signal)] sm:text-[24px]">
                        {featuredPost.title}
                      </h2>

                      <p className="mt-3 text-[14.5px] leading-[1.78] text-muted-foreground">
                        {featuredPost.summary}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border/80 pt-5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {featuredPost.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md border border-border/80 bg-[var(--surface-subtle)] px-2 py-0.5 text-[11.5px] text-muted-foreground"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <span className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-foreground transition-colors group-hover:text-[var(--signal)]">
                        <span>{copy.home.readArticle}</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>

                  {/* Right real architecture preview */}
                  <div className="flex items-center justify-center border-t border-border/80 bg-[var(--surface-subtle)]/70 p-4 sm:p-6 lg:col-span-6 lg:border-t-0 lg:border-l">
                    <div className="w-full overflow-hidden rounded-xl border border-border/90 bg-white p-2 shadow-sm transition-shadow duration-300 group-hover:shadow-md dark:border-white/12 dark:bg-[#F2F2EE]">
                      <div className="overflow-hidden rounded-lg">
                        <img
                          src={featuredPost.coverImage}
                          alt={featuredPost.title}
                          className="aspect-[16/10] w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.025]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            </Link>
          </div>
        )}

        {/* Posts Grid or List */}
        {filteredPosts.length === 0 ? (
          <p className="py-12 text-[14.5px] text-muted-foreground">
            {copy.home.emptyCategory}
          </p>
        ) : viewMode === 'grid' ? (
          <LayoutGroup>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {gridPosts.map((post) => (
                <motion.div
                  key={post.slug}
                  layout
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className="h-full"
                >
                  <Link href={`/posts/${post.slug}`} className="group block h-full">
                    <SpotlightCard
                      theme={theme}
                      spotlightColor={spotlightColor}
                      intensity={0.11}
                      borderGlow={0.42}
                      spotlightSize={280}
                      className="flex h-full flex-col !rounded-2xl !p-0 transition-transform duration-300 ease-out hover:-translate-y-0.5"
                    >
                      {/* Editorial Cover Artwork */}
                      {post.coverImage && (
                        <div className="relative overflow-hidden border-b border-border/80 bg-[var(--surface-subtle)]">
                          <img
                            src={post.coverImage}
                            alt=""
                            aria-hidden="true"
                            className={cn(
                              'aspect-[16/9] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]',
                              post.coverKind === 'diagram' && 'bg-white p-2 object-contain'
                            )}
                          />
                          {/* Subtle dark-mode vignette so daylight gallery art blends harmoniously */}
                          {post.coverKind === 'artwork' && (
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent dark:from-black/30 dark:via-black/5"
                            />
                          )}
                        </div>
                      )}

                      {/* Card Body */}
                      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11.5px] text-muted-foreground">
                            <time dateTime={post.date}>{post.date}</time>
                            <span aria-hidden="true" className="text-border-strong">·</span>
                            <span>{copy.categories[post.category]}</span>
                            <span aria-hidden="true" className="text-border-strong">·</span>
                            <span>{post.readingTime}</span>
                          </div>

                          <h2 className="mt-2.5 text-[17.5px] font-semibold leading-[1.4] tracking-[-0.018em] text-foreground transition-colors group-hover:text-[var(--signal)] sm:text-[18.5px]">
                            {post.title}
                          </h2>

                          <p className="mt-2 line-clamp-2 text-[14px] leading-[1.72] text-muted-foreground">
                            {post.summary}
                          </p>
                        </div>

                        <div className="mt-5 flex items-center justify-between gap-2 pt-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {post.tags.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                className="rounded-md border border-border/75 bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] text-muted-foreground transition-colors group-hover:border-border-strong"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>

                          <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground/70 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--signal)]" />
                        </div>
                      </div>
                    </SpotlightCard>
                  </Link>
                </motion.div>
              ))}
            </div>
          </LayoutGroup>
        ) : (
          /* Clean Modern Compact List View */
          <LayoutGroup>
            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs">
              <ul className="divide-y divide-border/80">
                {filteredPosts.map((post) => (
                  <motion.li
                    key={post.slug}
                    layout
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                  >
                    <Link
                      href={`/posts/${post.slug}`}
                      className="group flex flex-col gap-2 px-5 py-4.5 transition-colors hover:bg-[var(--surface-subtle)]/75 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11.5px] text-muted-foreground">
                          <time dateTime={post.date}>{post.date}</time>
                          <span aria-hidden="true">·</span>
                          <span>{copy.categories[post.category]}</span>
                          <span aria-hidden="true">·</span>
                          <span>{post.readingTime}</span>
                        </div>
                        <h2 className="mt-1 text-[16px] font-semibold tracking-[-0.015em] text-foreground transition-colors group-hover:text-[var(--signal)]">
                          {post.title}
                        </h2>
                        <p className="mt-1 line-clamp-1 text-[13.5px] text-muted-foreground">
                          {post.summary}
                        </p>
                      </div>

                      <ArrowRight className="hidden h-4 w-4 shrink-0 text-muted-foreground/60 transition-all duration-200 group-hover:translate-x-1 group-hover:text-[var(--signal)] sm:block" />
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </div>
          </LayoutGroup>
        )}
      </div>
    </div>
  )
}
