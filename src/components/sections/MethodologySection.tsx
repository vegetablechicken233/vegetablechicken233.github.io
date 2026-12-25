import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Compass,
  FileText,
  Layers,
  Repeat,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react'
import { SITE_PROFILE, type MethodologyNode } from '@content/profile'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getCopy } from '@/lib/i18n'
import type { MethodologyArticle, MethodologyCategory } from '@/lib/content'
import { TransitionPanel } from '@/components/atoms/motion-primitives/transition-panel'
import { MarkdownRenderer } from '@/components/MarkdownRenderer'
import { cn } from '@/lib/utils'

interface MethodologySectionProps {
  articles: MethodologyArticle[]
  activeArticleSlug: string | null
  onOpenArticle: (slug: string | null) => void
}

const NODE_ICONS: Record<MethodologyNode['icon'], React.ElementType> = {
  compass: Compass,
  layers: Layers,
  shield: ShieldCheck,
  repeat: Repeat,
}

const CATEGORIES: MethodologyCategory[] = ['all', 'harness', 'orchestration', 'evaluation']

export function MethodologySection({
  articles,
  activeArticleSlug,
  onOpenArticle,
}: MethodologySectionProps) {
  const { locale } = useAppPreferences()
  const copy = getCopy(locale)

  const [activeStepIdx, setActiveStepIdx] = useState(0)
  const [category, setCategory] = useState<MethodologyCategory>('all')

  const activeArticle = useMemo(
    () => articles.find((a) => a.slug === activeArticleSlug) ?? null,
    [articles, activeArticleSlug]
  )

  useEffect(() => {
    if (!activeArticle) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onOpenArticle(null)
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [activeArticle, onOpenArticle])

  const filteredArticles = useMemo(() => {
    if (category === 'all') return articles
    return articles.filter((article) => article.category === category)
  }, [articles, category])

  const loopNodes = SITE_PROFILE.methodologyLoop

  return (
    <section id="methodology" className="relative scroll-mt-16 border-b border-border py-16 sm:py-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        {/* Section Header */}
        <div className="max-w-2xl">
          <div className="font-mono text-[11.5px] font-semibold tracking-[0.14em] text-[var(--signal)] uppercase">
            {copy.methodology.eyebrow}
          </div>
          <h2 className="mt-2.5 text-[28px] leading-[1.18] font-bold tracking-[-0.03em] text-foreground sm:text-[36px]">
            {copy.methodology.title}
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            {copy.methodology.subtitle}
          </p>
        </div>

        {/* Upper Zone: Horizontal 4-Step Engineering Flow Diagram + Anti-Pattern Comparison */}
        <div className="hardware-bezel mt-9 overflow-hidden rounded-xl border border-border-strong bg-card">
          {/* 4 Horizontal Pipeline Steps with Clean Engineering Arrows */}
          <div className="border-b border-border bg-[var(--surface-panel)]/65 p-4 sm:p-5">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-3">
              {loopNodes.map((node, idx) => {
                const Icon = NODE_ICONS[node.icon]
                const isActive = activeStepIdx === idx
                return (
                  <div key={node.id} className="relative flex items-center">
                    <button
                      type="button"
                      onClick={() => setActiveStepIdx(idx)}
                      className={cn(
                        'relative flex w-full cursor-pointer items-center gap-3 rounded-[8px] border px-3.5 py-3 text-left transition-colors',
                        isActive
                          ? 'border-[#1F2126] bg-[#1F2126] text-[#FCFBF8] dark:border-[#ECEAE4] dark:bg-[#ECEAE4] dark:text-[#141519]'
                          : 'border-border bg-card text-foreground hover:border-border-strong hover:bg-secondary/60'
                      )}
                    >
                      <span
                        className={cn(
                          'flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border',
                          isActive
                            ? 'border-white/15 bg-white/10 text-[#DF6E4B] dark:border-black/15 dark:bg-black/8 dark:text-[#CC4E2A]'
                            : 'border-border bg-[var(--surface-recessed)] text-muted-foreground'
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={cn(
                              'font-mono text-[10px] font-semibold tracking-wider',
                              isActive
                                ? 'text-[#DF6E4B] dark:text-[#CC4E2A]'
                                : 'text-muted-foreground'
                            )}
                          >
                            STEP {node.step}
                          </span>
                          {idx < loopNodes.length - 1 && (
                            <ArrowRight
                              className={cn(
                                'hidden h-3.5 w-3.5 lg:inline',
                                isActive ? 'opacity-70' : 'text-muted-foreground/45'
                              )}
                            />
                          )}
                        </div>
                        <div className="truncate text-[13.5px] font-semibold">
                          {node.shortLabel[locale]}
                        </div>
                      </div>
                    </button>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Interactive Step Breakdown Panel (Principle + Anti-Pattern vs Practice + Deliverables) */}
          <div className="p-5 sm:p-7">
            <TransitionPanel
              activeIndex={activeStepIdx}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              variants={{
                enter: { opacity: 0, y: 6 },
                center: { opacity: 1, y: 0 },
                exit: { opacity: 0, y: -6 },
              }}
            >
              {loopNodes.map((node) => (
                <div
                  key={node.id}
                  className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-7"
                >
                  {/* Column 1: Core Principle */}
                  <div className="lg:col-span-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase">
                        {copy.methodology.principleLabel}
                      </span>
                      <span className="rounded-full border border-[var(--led-green)]/30 bg-[var(--led-green)]/10 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-[var(--led-green)]">
                        {node.signal[locale]}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-[20px] font-bold tracking-tight text-foreground">
                      {node.step} · {node.label[locale]}
                    </h3>
                    <p className="mt-1 text-[13.5px] font-medium text-[var(--signal)]">
                      {node.tagline[locale]}
                    </p>
                    <p className="mt-3 text-[14px] leading-[1.78] text-muted-foreground">
                      {node.description[locale]}
                    </p>
                  </div>

                  {/* Column 2: Common Anti-Pattern vs Engineering Practice */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
                    <div className="rounded-[8px] border border-dashed border-[var(--signal)]/35 bg-[var(--signal-soft)]/55 p-4">
                      <div className="flex items-center gap-1.5 font-mono text-[10.5px] font-semibold tracking-wider text-[var(--signal)] uppercase">
                        <XCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{copy.methodology.antiPatternLabel}</span>
                      </div>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-foreground/85">
                        {node.antiPattern[locale]}
                      </p>
                    </div>

                    <div className="rounded-[8px] border border-[var(--led-green)]/30 bg-[var(--led-green)]/8 p-4">
                      <div className="flex items-center gap-1.5 font-mono text-[10.5px] font-semibold tracking-wider text-[var(--led-green)] uppercase">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        <span>{copy.methodology.practiceLabel}</span>
                      </div>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-foreground/90">
                        {node.practice[locale]}
                      </p>
                    </div>
                  </div>

                  {/* Column 3: Deterministic Deliverables */}
                  <div className="rounded-[8px] border border-border bg-[var(--surface-recessed)] p-4 sm:p-5 lg:col-span-3">
                    <div className="font-mono text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase">
                      {copy.methodology.deliverablesLabel}
                    </div>
                    <ul className="mt-3.5 space-y-2.5">
                      {node.artifacts[locale].map((artifact) => (
                        <li
                          key={artifact}
                          className="flex items-start gap-2 text-[13.5px] leading-snug font-medium text-foreground"
                        >
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--signal)]" />
                          <span>{artifact}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </TransitionPanel>
          </div>
        </div>

        {/* Lower Zone: Technical Publication Essays Library */}
        <div className="mt-14 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h3 className="text-[20px] font-bold tracking-tight text-foreground">
              {copy.methodology.articlesHeading}
            </h3>
            <p className="mt-1 font-mono text-[12px] text-muted-foreground">
              {copy.methodology.articlesSubheading}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Methodology categories"
            className="relative isolate flex w-fit flex-wrap items-center gap-1 rounded-[7px] border border-border-strong bg-[var(--surface-panel)] p-1"
          >
            {CATEGORIES.map((cat) => {
              const isSelected = category === cat
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setCategory(cat)}
                  className={cn(
                    'relative cursor-pointer rounded-[5px] px-3 py-1.5 text-[12px] font-semibold transition-colors',
                    isSelected
                      ? 'text-[#FCFBF8] dark:text-[#141519]'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="methodology-cat-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 z-0 rounded-[5px] bg-[#1F2126] dark:bg-[#ECEAE4]"
                    />
                  )}
                  <span className="relative z-10">{copy.methodology.categories[cat]}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Monograph Catalog Cards */}
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {filteredArticles.map((article, idx) => (
            <motion.button
              key={article.slug}
              type="button"
              layout
              onClick={() => onOpenArticle(article.slug)}
              className="hardware-bezel group relative flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-xl border border-border-strong bg-card p-6 text-left transition-all duration-200 hover:-translate-y-1 hover:border-foreground/30"
            >
              {/* Animated left terracotta publication spine on hover */}
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-[3px] origin-top scale-y-0 bg-[var(--signal)] transition-transform duration-300 group-hover:scale-y-100"
              />

              <div className="w-full">
                <div className="flex items-center justify-between gap-2 pb-3 font-mono text-[11px]">
                  <span className="font-semibold text-[var(--signal)]">
                    0{article.order || idx + 1}
                  </span>
                  <span className="rounded-[4px] border border-border bg-[var(--surface-panel)] px-2 py-0.5 text-[10.5px] font-medium text-foreground">
                    {copy.methodology.categories[article.category]}
                  </span>
                </div>

                <h4 className="mt-1 text-[18px] leading-[1.38] font-bold tracking-tight text-foreground transition-colors group-hover:text-[var(--signal)]">
                  {article.title}
                </h4>

                <p className="mt-2.5 line-clamp-3 text-[13.5px] leading-[1.75] text-muted-foreground">
                  {article.summary}
                </p>
              </div>

              <div className="mt-6 w-full">
                <div className="flex flex-wrap gap-1.5">
                  {article.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-[4px] border border-border bg-[var(--surface-recessed)] px-2 py-0.5 font-mono text-[10.5px] text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border pt-3.5 text-[12px]">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {article.readingTime} · {article.updatedAt}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[var(--signal)] transition-transform group-hover:translate-x-0.5">
                    {copy.methodology.readArticle}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Editorial Two-Column Magazine Reader Modal */}
      <AnimatePresence>
        {activeArticle && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
            <motion.div
              key="article-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => onOpenArticle(null)}
              className="fixed inset-0 bg-[#141519]/65 backdrop-blur-xs"
            />

            <motion.article
              key={`article-dialog-${activeArticle.slug}`}
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              role="dialog"
              aria-modal="true"
              aria-label={activeArticle.title}
              className="relative z-10 flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-border-strong bg-card shadow-[0_32px_90px_-20px_rgba(20,21,25,0.5)]"
            >
              <div className="flex items-start justify-between gap-4 border-b border-border bg-[var(--surface-panel)] px-6 py-5 sm:px-8">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                    <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#1F2126] px-2 py-0.5 font-semibold text-[#FCFBF8] dark:bg-[#ECEAE4] dark:text-[#141519]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--signal)]" />
                      {copy.methodology.categories[activeArticle.category]}
                    </span>
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {activeArticle.readingTime}
                    </span>
                    <span className="text-muted-foreground">
                      · {copy.methodology.updatedPrefix} {activeArticle.updatedAt}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-[21px] leading-snug font-bold tracking-tight text-foreground sm:text-[26px]">
                    {activeArticle.title}
                  </h3>
                  {activeArticle.subtitle && (
                    <p className="mt-1 text-[13.5px] text-muted-foreground">
                      {activeArticle.subtitle}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onOpenArticle(null)}
                  aria-label="Close reader"
                  className="keycap-secondary inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[6px]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[minmax(0,1fr)_250px]">
                <div className="min-w-0 px-6 py-6 sm:px-8 sm:py-7">
                  <MarkdownRenderer content={activeArticle.body} />
                </div>

                {activeArticle.headings.length > 0 && (
                  <aside className="hidden min-w-0 border-l border-border bg-[var(--surface-panel)]/55 p-5 lg:block">
                    <div className="sticky top-5">
                      <div className="font-mono text-[10.5px] font-semibold tracking-[0.12em] text-[var(--signal)] uppercase">
                        {copy.methodology.tocTitle}
                      </div>
                      <ul className="mt-3 space-y-2.5 text-[12.5px]">
                        {activeArticle.headings.map((h) => (
                          <li key={h.id} className={h.level === 3 ? 'pl-3' : undefined}>
                            <a
                              href={`#${h.id}`}
                              className="block break-words leading-snug text-muted-foreground transition-colors hover:text-[var(--signal)]"
                            >
                              {h.text}
                            </a>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-6 border-t border-border pt-4">
                        <div className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                          {copy.methodology.sourceLabel}
                        </div>
                        <div className="mt-1.5 flex items-start gap-1.5 break-all font-mono text-[10.5px] leading-relaxed text-foreground/80">
                          <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--signal)]" />
                          <span>{activeArticle.sourcePath}</span>
                        </div>
                      </div>
                    </div>
                  </aside>
                )}
              </div>
            </motion.article>
          </div>
        )}
      </AnimatePresence>
    </section>
  )
}
