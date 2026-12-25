import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  AlertTriangle,
  ArrowDown,
  ArrowDownRight,
  ArrowRight,
  CheckCircle2,
  Command,
  Github,
  RotateCw,
  Terminal,
} from 'lucide-react'
import { SITE_PROFILE } from '@content/profile'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getCopy } from '@/lib/i18n'
import { cn } from '@/lib/utils'

interface HeroSectionProps {
  onOpenCommand: () => void
}

export function HeroSection({ onOpenCommand }: HeroSectionProps) {
  const { locale } = useAppPreferences()
  const copy = getCopy(locale)
  const prefersReducedMotion = useReducedMotion()
  const [modeId, setModeId] = useState<'adhoc' | 'harness'>('harness')

  const modes = SITE_PROFILE.hero.comparison.modes
  const activeMode = modes.find((m) => m.id === modeId) ?? modes[1]
  const isHarness = activeMode.id === 'harness'

  return (
    <section
      id="hero"
      className="relative flex min-h-[calc(100vh-3.5rem)] items-center overflow-hidden border-b border-border pt-22 pb-14 sm:pt-24 sm:pb-16"
    >
      {/* Subtle, calm paper architectural grid with radial breathing mask */}
      <div
        aria-hidden="true"
        className="swiss-grid pointer-events-none absolute inset-0 opacity-75 [mask-image:radial-gradient(ellipse_78%_72%_at_50%_42%,#000_32%,transparent_100%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Author Thesis & Editorial Monograph Typography */}
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1 text-[12px] font-medium text-muted-foreground"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--led-green)]" />
              <span>{SITE_PROFILE.hero.eyebrow[locale]}</span>
            </motion.div>

            {/* Dual-Tier Editorial Headline */}
            <div className="mt-6 space-y-1.5">
              <div className="overflow-hidden">
                <motion.h1
                  key={`hero-h1-${locale}`}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { clipPath: 'inset(0 0 100% 0)', y: 18, opacity: 0.2 }
                  }
                  animate={{ clipPath: 'inset(0 0 0% 0)', y: 0, opacity: 1 }}
                  transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
                  className="text-[31px] leading-[1.12] font-bold tracking-[-0.038em] text-foreground sm:text-[48px] xl:text-[54px]"
                >
                  {SITE_PROFILE.hero.headlinePrimary[locale]}
                </motion.h1>
              </div>

              <div className="overflow-hidden pb-1.5">
                <motion.div
                  key={`hero-h2-${locale}`}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { clipPath: 'inset(0 0 100% 0)', y: 18, opacity: 0.2 }
                  }
                  animate={{ clipPath: 'inset(0 0 0% 0)', y: 0, opacity: 1 }}
                  transition={{ duration: 0.62, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className="inline-block"
                >
                  <span className="text-[28px] leading-[1.14] font-semibold tracking-[-0.034em] text-[#454750] sm:text-[44px] xl:text-[50px] dark:text-[#BDBBB3]">
                    {SITE_PROFILE.hero.headlineHighlight[locale]}
                  </span>
                  <span
                    aria-hidden="true"
                    className="ml-1.5 inline-block h-2.5 w-2.5 rounded-full bg-[var(--signal)] align-baseline sm:h-3 sm:w-3"
                  />
                  <motion.span
                    aria-hidden="true"
                    initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.7, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    style={{ originX: 0 }}
                    className="mt-2.5 block h-[2px] w-full bg-gradient-to-r from-[var(--signal)] via-[var(--signal)]/45 to-transparent"
                  />
                </motion.div>
              </div>
            </div>

            {/* Direct Personal Bio */}
            <motion.p
              key={`hero-bio-${locale}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.22 }}
              className="mt-5 max-w-[540px] text-[15px] leading-[1.82] text-muted-foreground sm:text-[15.5px]"
            >
              {SITE_PROFILE.hero.description[locale]}
            </motion.p>

            {/* Primary & Secondary Actions */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mt-7 flex flex-wrap items-center gap-2.5"
            >
              <a
                href="#methodology"
                className="keycap-primary inline-flex h-10.5 items-center gap-2 rounded-[7px] px-4.5 text-[13px] font-semibold"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--signal)]" />
                <span>{SITE_PROFILE.hero.primaryCta[locale]}</span>
                <ArrowRight className="h-4 w-4 opacity-80" />
              </a>

              <a
                href="#projects"
                className="keycap-secondary inline-flex h-10.5 items-center gap-1.5 rounded-[7px] px-4 text-[13px] font-semibold"
              >
                <span>{SITE_PROFILE.hero.secondaryCta[locale]}</span>
                <ArrowDownRight className="h-4 w-4 text-[var(--signal)]" />
              </a>

              <a
                href={SITE_PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex h-10.5 items-center gap-1.5 rounded-[7px] px-2.5 font-mono text-[12px] font-medium text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground"
              >
                <Github className="h-4 w-4 shrink-0" />
                <span>@{SITE_PROFILE.githubUsername}</span>
              </a>
            </motion.div>

            {/* Clean Footnote */}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-4 text-[12.5px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Terminal className="h-3.5 w-3.5 text-[var(--signal)]" />
                <span>{SITE_PROFILE.role[locale]}</span>
              </span>
              <button
                type="button"
                onClick={onOpenCommand}
                className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[11.5px] transition-colors hover:text-[var(--signal)]"
              >
                <Command className="h-3 w-3" />
                <span>{copy.hero.cmdkTip}</span>
              </button>
            </div>
          </div>

          {/* Right: Live Interactive AI Engineering Paradigm Comparison Card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.62, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="hardware-bezel overflow-hidden rounded-xl border border-border-strong bg-card">
              {/* Card Header + Spring Segmented Comparison Switch */}
              <div className="border-b border-border bg-[var(--surface-panel)]/70 p-4 sm:px-5 sm:py-4">
                <div className="flex flex-col items-start justify-between gap-1.5 sm:flex-row sm:items-center sm:gap-2">
                  <h2 className="text-[14px] font-semibold tracking-tight text-foreground">
                    {SITE_PROFILE.hero.comparison.title[locale]}
                  </h2>
                  <span
                    className={cn(
                      'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold',
                      isHarness
                        ? 'border-[var(--led-green)]/35 bg-[var(--led-green)]/10 text-[var(--led-green)]'
                        : 'border-[var(--signal)]/35 bg-[var(--signal-soft)] text-[var(--signal)]'
                    )}
                  >
                    <span
                      className={cn(
                        'h-1.5 w-1.5 rounded-full',
                        isHarness ? 'bg-[var(--led-green)]' : 'bg-[var(--signal)]'
                      )}
                    />
                    {activeMode.badge[locale]}
                  </span>
                </div>
                <p className="mt-1 text-[12px] text-muted-foreground">
                  {SITE_PROFILE.hero.comparison.caption[locale]}
                </p>

                {/* Spring Segmented Switch */}
                <div
                  role="tablist"
                  aria-label="AI workflow comparison"
                  className="relative isolate mt-3 grid grid-cols-2 gap-1 rounded-[8px] border border-border-strong bg-[var(--surface-recessed)] p-1"
                >
                  {modes.map((m) => {
                    const selected = m.id === modeId
                    return (
                      <button
                        key={m.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setModeId(m.id)}
                        className={cn(
                          'relative cursor-pointer rounded-[6px] px-2 py-2 text-center text-[11.5px] font-semibold transition-colors sm:px-3 sm:text-[12.5px]',
                          selected
                            ? 'text-[#FCFBF8] dark:text-[#141519]'
                            : 'text-muted-foreground hover:text-foreground'
                        )}
                      >
                        {selected && (
                          <motion.span
                            layoutId="hero-compare-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                            className="absolute inset-0 z-0 rounded-[6px] bg-[#1F2126] dark:bg-[#ECEAE4]"
                          />
                        )}
                        <span className="relative z-10">{m.label[locale]}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Animated Interactive Node Flow Body */}
              <div className="p-4 sm:p-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${activeMode.id}-${locale}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <p className="text-[13px] leading-relaxed text-muted-foreground">
                      {activeMode.summary[locale]}
                    </p>

                    {/* 4-Step Execution Flow Nodes */}
                    <div className="relative mt-4 space-y-2">
                      {activeMode.steps.map((node, idx) => (
                        <div key={node.id}>
                          <motion.div
                            initial={prefersReducedMotion ? false : { opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.24, delay: idx * 0.05 }}
                            className={cn(
                              'flex items-center justify-between gap-3 rounded-[8px] border px-3.5 py-2.5 transition-colors',
                              node.status === 'verified'
                                ? 'border-border bg-[var(--surface-recessed)]/75'
                                : 'border-dashed border-[var(--signal)]/35 bg-[var(--signal-soft)]/60'
                            )}
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span
                                className={cn(
                                  'flex h-6 w-6 shrink-0 items-center justify-center rounded-[5px] font-mono text-[10.5px] font-bold',
                                  node.status === 'verified'
                                    ? 'bg-[#1F2126] text-[#FCFBF8] dark:bg-[#ECEAE4] dark:text-[#141519]'
                                    : 'bg-[var(--signal)]/15 text-[var(--signal)]'
                                )}
                              >
                                {node.step}
                              </span>
                              <div className="min-w-0">
                                <div className="truncate text-[13px] font-semibold text-foreground">
                                  {node.label[locale]}
                                </div>
                                <div className="truncate text-[11.5px] text-muted-foreground">
                                  {node.detail[locale]}
                                </div>
                              </div>
                            </div>

                            {node.status === 'verified' ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--led-green)]" />
                            ) : (
                              <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--signal)]" />
                            )}
                          </motion.div>

                          {idx < activeMode.steps.length - 1 && (
                            <div className="flex justify-center py-0.5">
                              <ArrowDown
                                className={cn(
                                  'h-3.5 w-3.5',
                                  isHarness ? 'text-muted-foreground/60' : 'text-[var(--signal)]/60'
                                )}
                              />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Loop Status Indicator Bar */}
                    <div
                      className={cn(
                        'mt-3.5 flex items-center justify-center gap-2 rounded-[6px] border px-3 py-1.5 font-mono text-[11px]',
                        isHarness
                          ? 'border-[var(--led-green)]/30 bg-[var(--led-green)]/8 text-[var(--led-green)]'
                          : 'border-dashed border-[var(--signal)]/35 bg-[var(--signal-soft)] text-[var(--signal)]'
                      )}
                    >
                      <RotateCw
                        className={cn(
                          'h-3 w-3 shrink-0',
                          isHarness && !prefersReducedMotion && 'animate-spin [animation-duration:9s]'
                        )}
                      />
                      <span>
                        {isHarness ? copy.hero.feedbackLoopLabel : copy.hero.openLoopLabel}
                      </span>
                    </div>

                    {/* Bottom 3-Metric Outcome Comparison Strip */}
                    <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-4">
                      {activeMode.metrics.map((m) => (
                        <div
                          key={m.label.en}
                          className="rounded-[6px] border border-border bg-[var(--surface-panel)]/70 px-3 py-2"
                        >
                          <div className="text-[11px] text-muted-foreground">
                            {m.label[locale]}
                          </div>
                          <div
                            className={cn(
                              'mt-0.5 font-mono text-[12.5px] font-bold',
                              m.tone === 'verified'
                                ? 'text-foreground'
                                : 'text-[var(--signal)]'
                            )}
                          >
                            {m.value[locale]}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
