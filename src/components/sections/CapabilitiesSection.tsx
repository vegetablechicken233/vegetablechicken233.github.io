import { useState } from 'react'
import { motion } from 'motion/react'
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  FolderKanban,
  Network,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { SITE_PROFILE, type CapabilityDimension, type ProofMetric } from '@content/profile'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getCopy } from '@/lib/i18n'
import type { MethodologyArticle, ProjectItem } from '@/lib/content'
import { NumberTicker } from '@/components/atoms/magicui/number-ticker'
import { TransitionPanel } from '@/components/atoms/motion-primitives/transition-panel'
import { cn } from '@/lib/utils'

interface CapabilitiesSectionProps {
  articles: MethodologyArticle[]
  projects: ProjectItem[]
  onOpenArticle: (slug: string) => void
  onOpenProject: (slug: string) => void
}

const CAP_ICONS: Record<CapabilityDimension['icon'], React.ElementType> = {
  cpu: Cpu,
  network: Network,
  'shield-check': ShieldCheck,
  sparkles: Sparkles,
}

export function CapabilitiesSection({
  articles,
  projects,
  onOpenArticle,
  onOpenProject,
}: CapabilitiesSectionProps) {
  const { locale } = useAppPreferences()
  const copy = getCopy(locale)
  const [activeCapIdx, setActiveCapIdx] = useState(0)

  return (
    <section id="capabilities" className="relative scroll-mt-16 border-b border-border py-14 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        {/* Section Heading */}
        <div className="max-w-2xl">
          <div className="font-mono text-[11.5px] font-semibold tracking-[0.14em] text-[var(--signal)] uppercase">
            {copy.capabilities.eyebrow}
          </div>
          <h2 className="mt-2.5 text-[28px] leading-[1.18] font-bold tracking-[-0.03em] text-foreground sm:text-[36px]">
            {copy.capabilities.title}
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            {copy.capabilities.subtitle}
          </p>
        </div>

        {/* Top Strip: 4 Restrained Architectural Fact Metrics */}
        <div className="mt-7 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border-strong bg-border lg:grid-cols-4">
          {(SITE_PROFILE.metrics as ProofMetric[]).map((metric, idx) => (
            <div key={metric.id} className="bg-card p-4 sm:p-5">
              <div className="flex flex-wrap items-baseline font-mono text-[24px] font-bold tracking-tight text-foreground sm:text-[30px]">
                <span className="inline-flex items-baseline">
                  {metric.prefix && (
                    <span>
                      {metric.prefix.includes('→') ? (
                        <>
                          {metric.prefix.split('→')[0].trim()}
                          <span className="mx-1.5 text-[var(--signal)]">→</span>
                          {metric.prefix.split('→')[1].trim()}
                        </>
                      ) : (
                        metric.prefix
                      )}
                    </span>
                  )}
                  <NumberTicker
                    value={metric.value}
                    decimalPlaces={metric.decimalPlaces ?? 0}
                    delay={idx * 0.05}
                    className="tracking-tight text-foreground dark:text-foreground"
                  />
                  {metric.suffix && <span className="text-[var(--signal)]">{metric.suffix}</span>}
                </span>
                {metric.unit && (
                  <span className="ml-1.5 font-sans text-[12.5px] font-semibold tracking-normal text-[var(--signal)] sm:text-[13.5px]">
                    {metric.unit[locale]}
                  </span>
                )}
              </div>
              <div className="mt-1.5 text-[14px] font-semibold text-foreground">
                {metric.label[locale]}
              </div>
              <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
                {metric.caption[locale]}
              </p>
            </div>
          ))}
        </div>

        {/* Capability ↔ Methodology ↔ Project Evidence Panel */}
        <div className="hardware-bezel mt-6 overflow-hidden rounded-xl border border-border-strong bg-card">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Column: 4 Capability Dimension Selectors */}
            <div className="border-b border-border bg-[var(--surface-panel)]/65 p-3 sm:p-4 lg:col-span-4 lg:border-r lg:border-b-0">
              <div className="relative isolate flex flex-col gap-1.5">
                {SITE_PROFILE.capabilities.map((cap, idx) => {
                  const Icon = CAP_ICONS[cap.icon]
                  const selected = idx === activeCapIdx
                  return (
                    <button
                      key={cap.id}
                      type="button"
                      onClick={() => setActiveCapIdx(idx)}
                      className={cn(
                        'relative flex cursor-pointer items-start gap-3 rounded-[8px] px-3.5 py-3.5 text-left transition-colors',
                        selected
                          ? 'text-[#FCFBF8] dark:text-[#141519]'
                          : 'text-foreground hover:bg-secondary/70'
                      )}
                    >
                      {selected && (
                        <motion.span
                          layoutId="capability-evidence-pill"
                          transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                          className="absolute inset-0 z-0 rounded-[8px] bg-[#1F2126] dark:bg-[#ECEAE4]"
                        />
                      )}
                      <span
                        className={cn(
                          'relative z-10 mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border',
                          selected
                            ? 'border-white/15 bg-white/10 text-[#DF6E4B] dark:border-black/15 dark:bg-black/8 dark:text-[#CC4E2A]'
                            : 'border-border bg-card text-muted-foreground'
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="relative z-10 min-w-0">
                        <div className="text-[14px] font-semibold">{cap.title[locale]}</div>
                        <div
                          className={cn(
                            'mt-0.5 line-clamp-1 text-[12px]',
                            selected
                              ? 'text-[#B2B5BF] dark:text-[#4C4E56]'
                              : 'text-muted-foreground'
                          )}
                        >
                          {cap.subtitle[locale]}
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Right Column: Practice Details + Direct Clickable Evidence Links */}
            <div className="p-5 sm:p-6 lg:col-span-8">
              <TransitionPanel
                activeIndex={activeCapIdx}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                variants={{
                  enter: { opacity: 0, y: 6 },
                  center: { opacity: 1, y: 0 },
                  exit: { opacity: 0, y: -6 },
                }}
              >
                {SITE_PROFILE.capabilities.map((cap) => {
                  const linkedArticles = articles.filter((a) =>
                    cap.relatedArticleSlugs.includes(a.slug)
                  )
                  const linkedProjects = projects.filter((p) =>
                    cap.relatedProjectSlugs.includes(p.slug)
                  )

                  return (
                    <div key={cap.id} className="space-y-5">
                      <div>
                        <h3 className="text-[21px] font-bold tracking-tight text-foreground">
                          {cap.title[locale]}
                        </h3>
                        <p className="mt-1 text-[13.5px] font-medium text-[var(--signal)]">
                          {cap.subtitle[locale]}
                        </p>
                        <p className="mt-3 text-[14.5px] leading-[1.8] text-muted-foreground">
                          {cap.summary[locale]}
                        </p>
                      </div>

                      {/* Key Engineering Practices */}
                      <div>
                        <div className="font-mono text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase">
                          {copy.capabilities.highlightsLabel}
                        </div>
                        <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          {cap.highlights[locale].map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2 rounded-[6px] border border-border bg-[var(--surface-recessed)]/75 px-3 py-2.5 text-[13px] leading-snug text-foreground"
                            >
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--signal)]" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Direct Evidence Links: Methodology Essays & Core Systems */}
                      <div className="grid grid-cols-1 gap-4 border-t border-border pt-5 sm:grid-cols-2">
                        <div>
                          <div className="flex items-center gap-1.5 font-mono text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase">
                            <BookOpen className="h-3.5 w-3.5 text-[var(--signal)]" />
                            <span>{copy.capabilities.evidenceArticles}</span>
                          </div>
                          <div className="mt-2.5 space-y-2">
                            {linkedArticles.map((article) => (
                              <button
                                key={article.slug}
                                type="button"
                                onClick={() => onOpenArticle(article.slug)}
                                className="group flex w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] border border-border bg-card px-3 py-2.5 text-left transition-colors hover:border-[var(--signal)]/60 hover:bg-secondary/60"
                              >
                                <span className="truncate text-[13px] font-medium text-foreground group-hover:text-[var(--signal)]">
                                  {article.title}
                                </span>
                                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--signal)]" />
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center gap-1.5 font-mono text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase">
                            <FolderKanban className="h-3.5 w-3.5 text-[var(--led-green)]" />
                            <span>{copy.capabilities.evidenceProjects}</span>
                          </div>
                          <div className="mt-2.5 space-y-2">
                            {linkedProjects.map((project) => (
                              <button
                                key={project.slug}
                                type="button"
                                onClick={() => onOpenProject(project.slug)}
                                className="group flex w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] border border-border bg-card px-3 py-2.5 text-left transition-colors hover:border-[var(--led-green)]/60 hover:bg-secondary/60"
                              >
                                <div className="min-w-0">
                                  <div className="truncate text-[13px] font-semibold text-foreground group-hover:text-[var(--signal)]">
                                    {project.title}
                                  </div>
                                  <div className="truncate text-[11.5px] text-muted-foreground">
                                    {project.highlightMetric}
                                  </div>
                                </div>
                                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--signal)]" />
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Relevant Tech Stack */}
                      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
                        <span className="mr-1 font-mono text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase">
                          {copy.capabilities.stackLabel}:
                        </span>
                        {cap.stack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-[4px] border border-border bg-[var(--surface-panel)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-foreground"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </TransitionPanel>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
