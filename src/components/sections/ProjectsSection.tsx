import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowUpRight,
  BookOpen,
  ExternalLink,
  FileCode2,
  Github,
  LayoutGrid,
  List,
} from 'lucide-react'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getCopy } from '@/lib/i18n'
import type { ProjectCategory, ProjectItem } from '@/lib/content'
import { ProjectPreview } from '@/components/ProjectPreview'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { MarkdownRenderer } from '@/components/MarkdownRenderer'
import { cn } from '@/lib/utils'

interface ProjectsSectionProps {
  projects: ProjectItem[]
  activeProjectSlug: string | null
  onOpenProject: (slug: string | null) => void
}

const PROJECT_CATEGORIES: ProjectCategory[] = ['all', 'runtime', 'flywheel', 'context']

export function ProjectsSection({
  projects,
  activeProjectSlug,
  onOpenProject,
}: ProjectsSectionProps) {
  const { locale } = useAppPreferences()
  const copy = getCopy(locale)

  const [category, setCategory] = useState<ProjectCategory>('all')
  const [viewMode, setViewMode] = useState<'list' | 'cards'>('list')
  const [hoveredSlug, setHoveredSlug] = useState<string>(projects[0]?.slug ?? '')

  const filteredProjects = useMemo(() => {
    if (category === 'all') return projects
    return projects.filter((p) => p.category === category)
  }, [projects, category])

  useEffect(() => {
    if (!filteredProjects.some((p) => p.slug === hoveredSlug)) {
      setHoveredSlug(filteredProjects[0]?.slug ?? '')
    }
  }, [filteredProjects, hoveredSlug])

  const previewProject = useMemo(
    () => filteredProjects.find((p) => p.slug === hoveredSlug) ?? filteredProjects[0] ?? null,
    [filteredProjects, hoveredSlug]
  )

  const activeProject = useMemo(
    () => projects.find((p) => p.slug === activeProjectSlug) ?? null,
    [projects, activeProjectSlug]
  )

  const renderProjectTitle = (title: string, isActiveRow?: boolean) => {
    const parenIdx = title.indexOf('（')
    if (parenIdx === -1) return title
    const main = title.slice(0, parenIdx)
    const sub = title.slice(parenIdx)
    return (
      <>
        <span>{main}</span>
        <span
          className={cn(
            'block text-[13.5px] font-medium tracking-normal sm:text-[14px]',
            isActiveRow ? 'text-[#C5C7D0]' : 'text-muted-foreground'
          )}
        >
          {sub}
        </span>
      </>
    )
  }

  return (
    <section id="projects" className="relative scroll-mt-16 border-b border-border py-16 sm:py-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        {/* Header + Filter & List/Cards View Switch */}
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="font-mono text-[11.5px] font-semibold tracking-[0.14em] text-[var(--signal)] uppercase">
              {copy.projects.eyebrow}
            </div>
            <h2 className="mt-2.5 text-[28px] leading-[1.18] font-bold tracking-[-0.03em] text-foreground sm:text-[36px]">
              {copy.projects.title}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
              {copy.projects.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Category Filter Tabs */}
            <div
              role="tablist"
              aria-label="Project categories"
              className="relative isolate flex flex-wrap items-center gap-1 rounded-[7px] border border-border-strong bg-[var(--surface-panel)] p-1"
            >
              {PROJECT_CATEGORIES.map((cat) => {
                const isSelected = category === cat
                const renderProjectTitle = (title: string, isActiveRow?: boolean) => {
    const parenIdx = title.indexOf('（')
    if (parenIdx === -1) return title
    const main = title.slice(0, parenIdx)
    const sub = title.slice(parenIdx)
    return (
      <>
        <span>{main}</span>
        <span
          className={cn(
            'block text-[13.5px] font-medium tracking-normal sm:text-[14px]',
            isActiveRow ? 'text-[#C5C7D0]' : 'text-muted-foreground'
          )}
        >
          {sub}
        </span>
      </>
    )
  }

  return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setCategory(cat)}
                    className={cn(
                      'relative cursor-pointer rounded-[5px] px-2.5 py-1.5 text-[12px] font-semibold transition-colors',
                      isSelected
                        ? 'text-[#FCFBF8] dark:text-[#141519]'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="project-cat-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 z-0 rounded-[5px] bg-[#1F2126] dark:bg-[#ECEAE4]"
                      />
                    )}
                    <span className="relative z-10">{copy.projects.categories[cat]}</span>
                  </button>
                )
              })}
            </div>

            {/* List / Cards Switcher */}
            <div
              role="group"
              aria-label="View mode"
              className="relative isolate flex items-center gap-1 rounded-[7px] border border-border-strong bg-[var(--surface-panel)] p-1"
            >
              {(['list', 'cards'] as const).map((mode) => {
                const active = viewMode === mode
                const renderProjectTitle = (title: string, isActiveRow?: boolean) => {
    const parenIdx = title.indexOf('（')
    if (parenIdx === -1) return title
    const main = title.slice(0, parenIdx)
    const sub = title.slice(parenIdx)
    return (
      <>
        <span>{main}</span>
        <span
          className={cn(
            'block text-[13.5px] font-medium tracking-normal sm:text-[14px]',
            isActiveRow ? 'text-[#C5C7D0]' : 'text-muted-foreground'
          )}
        >
          {sub}
        </span>
      </>
    )
  }

  return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setViewMode(mode)}
                    className={cn(
                      'relative inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] px-2.5 py-1.5 text-[12px] font-semibold transition-colors',
                      active
                        ? 'text-[#FCFBF8] dark:text-[#141519]'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="project-view-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 z-0 rounded-[5px] bg-[#1F2126] dark:bg-[#ECEAE4]"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      {mode === 'list' ? (
                        <List className="h-3.5 w-3.5" />
                      ) : (
                        <LayoutGrid className="h-3.5 w-3.5" />
                      )}
                      <span>{mode === 'list' ? copy.projects.viewList : copy.projects.viewCards}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* VIEW 1: Clean Interactive List + Live Software Miniature Stage */}
        {viewMode === 'list' ? (
          <div className="mt-9 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Left: Numbered Project Rows */}
            <div className="divide-y divide-border border-y border-border lg:col-span-6">
              {filteredProjects.map((project, idx) => {
                const isActive = previewProject?.slug === project.slug
                const rowNumber = String(project.order || idx + 1).padStart(2, '0')
                const renderProjectTitle = (title: string, isActiveRow?: boolean) => {
    const parenIdx = title.indexOf('（')
    if (parenIdx === -1) return title
    const main = title.slice(0, parenIdx)
    const sub = title.slice(parenIdx)
    return (
      <>
        <span>{main}</span>
        <span
          className={cn(
            'block text-[13.5px] font-medium tracking-normal sm:text-[14px]',
            isActiveRow ? 'text-[#C5C7D0]' : 'text-muted-foreground'
          )}
        >
          {sub}
        </span>
      </>
    )
  }

  return (
                  <button
                    key={project.slug}
                    type="button"
                    onMouseEnter={() => setHoveredSlug(project.slug)}
                    onFocus={() => setHoveredSlug(project.slug)}
                    onClick={() => onOpenProject(project.slug)}
                    className={cn(
                      'group relative flex w-full cursor-pointer items-start justify-between gap-4 px-4 py-5 text-left transition-colors duration-150 sm:items-center sm:px-5 sm:py-6',
                      isActive
                        ? 'bg-[#1F2126] text-[#ECEAE4] dark:bg-[#23262F] dark:text-[#ECEAE4]'
                        : 'bg-transparent text-foreground hover:bg-secondary/60'
                    )}
                  >
                    <div className="flex min-w-0 items-start gap-4 sm:items-center">
                      <span
                        className={cn(
                          'shrink-0 font-mono text-[20px] leading-none font-bold tabular-nums sm:text-[24px]',
                          isActive ? 'text-[#DF6E4B]' : 'text-muted-foreground/55'
                        )}
                      >
                        {rowNumber}
                      </span>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3
                            className={cn(
                              'text-[16.5px] leading-snug font-bold tracking-tight sm:text-[17.5px]',
                              isActive ? 'text-[#F5F4F0]' : 'text-foreground'
                            )}
                          >
                            {renderProjectTitle(project.title, isActive)}
                          </h3>
                        </div>
                        <p
                          className={cn(
                            'mt-1.5 text-[13px] leading-relaxed',
                            isActive ? 'text-[#A9ACB6]' : 'text-muted-foreground'
                          )}
                        >
                          {project.tagline}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <span
                        className={cn(
                          'hidden rounded-[4px] border px-2 py-0.5 font-mono text-[10px] font-medium sm:inline-block',
                          isActive
                            ? 'border-white/15 bg-white/8 text-[#ECEAE4]'
                            : 'border-border bg-[var(--surface-panel)] text-foreground'
                        )}
                      >
                        {project.highlightMetric}
                      </span>
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 text-[11.5px] font-semibold transition-transform group-hover:translate-x-0.5',
                          isActive ? 'text-[#DF6E4B]' : 'text-muted-foreground'
                        )}
                      >
                        <span className="hidden sm:inline">{copy.projects.viewDetails}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Right: Sticky Live Software Miniature Preview Panel */}
            <div className="lg:sticky lg:top-20 lg:col-span-6">
              {previewProject && (
                <div className="hardware-bezel rounded-xl border border-border-strong bg-card p-5">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${previewProject.slug}-${locale}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <div className="mb-3 flex items-center justify-between gap-2 text-[12px]">
                        <span className="truncate font-mono text-[11px] font-semibold text-foreground">
                          {copy.projects.categories[previewProject.category]} · {previewProject.highlightMetric}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                          <span className="h-1.5 w-1.5 rounded-full bg-[var(--led-green)]" />
                          {previewProject.status}
                        </span>
                      </div>

                      <div
                        className="cursor-pointer"
                        onClick={() => onOpenProject(previewProject.slug)}
                      >
                        <ProjectPreview project={previewProject} locale={locale} />
                      </div>

                      <div className="mt-4">
                        <div className="flex flex-wrap gap-1.5">
                          {previewProject.techStack.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-[4px] border border-border bg-[var(--surface-panel)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-foreground"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                          <span className="text-[12px] text-muted-foreground">
                            {copy.projects.inspectHint}
                          </span>
                          <button
                            type="button"
                            onClick={() => onOpenProject(previewProject.slug)}
                            className="keycap-primary inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-[6px] px-4 text-[12.5px] font-semibold"
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-[var(--signal)]" />
                            <span>{copy.projects.viewDetails}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* VIEW 2: Clean 3-Column Software Showcase Cards */
          <div className="mt-9 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project, idx) => (
              <motion.button
                key={project.slug}
                type="button"
                layout
                onClick={() => onOpenProject(project.slug)}
                className="hardware-bezel group flex cursor-pointer flex-col justify-between overflow-hidden rounded-xl border border-border-strong bg-card p-5 text-left transition-all hover:-translate-y-1 hover:border-foreground/30"
              >
                <div className="w-full">
                  <div className="mb-3 flex items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="font-semibold text-[var(--signal)]">
                      0{project.order || idx + 1} · {copy.projects.categories[project.category]}
                    </span>
                    <span className="rounded-[4px] border border-border bg-[var(--surface-panel)] px-2 py-0.5 text-[10.5px] font-semibold text-foreground">
                      {project.highlightMetric}
                    </span>
                  </div>

                  <ProjectPreview project={project} locale={locale} compact />

                  <h3 className="mt-4 text-[17px] leading-snug font-bold tracking-tight text-foreground transition-colors group-hover:text-[var(--signal)]">
                    {renderProjectTitle(project.title)}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">
                    {project.tagline}
                  </p>
                </div>

                <div className="mt-5 flex w-full items-center justify-between border-t border-border pt-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    {project.techStack.slice(0, 2).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-[4px] border border-border bg-[var(--surface-recessed)] px-2 py-0.5 font-mono text-[10.5px] text-muted-foreground"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold text-[var(--signal)]">
                    {copy.projects.viewDetails}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </div>

      {/* Project Architecture Monograph Slide-Over Drawer */}
      <Sheet
        open={Boolean(activeProject)}
        onOpenChange={(open) => {
          if (!open) onOpenProject(null)
        }}
      >
        <SheetContent
          side="right"
          className="w-full gap-0 border-l border-border-strong bg-card p-0 sm:max-w-3xl"
        >
          {activeProject && (
            <div className="flex h-full flex-col overflow-hidden">
              <SheetHeader className="border-b border-border bg-[var(--surface-panel)] px-6 py-5 pr-12">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                  <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#1F2126] px-2 py-0.5 font-semibold text-[#FCFBF8] dark:bg-[#ECEAE4] dark:text-[#141519]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--signal)]" />
                    {copy.projects.categories[activeProject.category]}
                  </span>
                  <span className="rounded-[4px] border border-border bg-card px-2 py-0.5 font-semibold text-foreground">
                    {activeProject.highlightMetric}
                  </span>
                  <span className="text-muted-foreground">· {activeProject.status}</span>
                </div>
                <SheetTitle className="mt-2 text-[22px] leading-snug font-bold tracking-tight text-foreground sm:text-[24px]">
                  {activeProject.title}
                </SheetTitle>
                <SheetDescription className="text-[14px] text-muted-foreground">
                  {activeProject.tagline}
                </SheetDescription>
              </SheetHeader>

              <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-7">
                <ProjectPreview project={activeProject} locale={locale} />

                {/* External Links: Published Essays / Repo / Demo */}
                {(activeProject.externalLinks.length > 0 ||
                  activeProject.repoUrl ||
                  activeProject.demoUrl) && (
                  <div className="mt-5 rounded-[8px] border border-border bg-[var(--surface-recessed)]/85 p-4">
                    {activeProject.externalLinks.length > 0 && (
                      <div>
                        <div className="flex items-center gap-1.5 font-mono text-[10.5px] font-semibold tracking-wider text-[var(--signal)] uppercase">
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>{copy.projects.publishedEssaysTitle}</span>
                        </div>
                        <div className="mt-2.5 flex flex-col gap-2">
                          {activeProject.externalLinks.map((link) => (
                            <a
                              key={link.url}
                              href={link.url}
                              target="_blank"
                              rel="noreferrer noopener"
                              className="group flex items-center justify-between gap-3 rounded-[6px] border border-border bg-card px-3.5 py-2.5 text-[13px] font-medium text-foreground transition-colors hover:border-[var(--signal)]/60 hover:bg-secondary/60"
                            >
                              <span className="truncate group-hover:text-[var(--signal)]">
                                {link.label}
                              </span>
                              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-[var(--signal)]" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {(activeProject.repoUrl || activeProject.demoUrl) && (
                      <div
                        className={cn(
                          'flex flex-wrap items-center gap-3',
                          activeProject.externalLinks.length > 0 && 'mt-3 pt-3 border-t border-border'
                        )}
                      >
                        {activeProject.repoUrl && (
                          <a
                            href={activeProject.repoUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="keycap-primary inline-flex h-9 items-center gap-2 rounded-[6px] px-4 text-[12.5px] font-semibold"
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-[var(--signal)]" />
                            <Github className="h-3.5 w-3.5" />
                            <span>{copy.projects.openRepo}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        )}
                        {activeProject.demoUrl && (
                          <a
                            href={activeProject.demoUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="keycap-secondary inline-flex h-9 items-center gap-2 rounded-[6px] px-4 text-[12.5px] font-semibold"
                          >
                            <ExternalLink className="h-3.5 w-3.5 text-[var(--signal)]" />
                            <span>{copy.projects.openDemo}</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-5 rounded-[8px] border border-border bg-[var(--surface-panel)]/70 p-4">
                  <div className="font-mono text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase">
                    {copy.projects.techStackTitle}
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {activeProject.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-[4px] border border-border bg-card px-2.5 py-1 font-mono text-[11.5px] font-medium text-foreground"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6">
                  <MarkdownRenderer content={activeProject.body} />
                </div>

                <div className="mt-8 flex items-center gap-2 border-t border-border pt-4 font-mono text-[11px] text-muted-foreground">
                  <FileCode2 className="h-3.5 w-3.5 text-[var(--signal)]" />
                  <span>
                    {copy.projects.sourceLabel}: {activeProject.sourcePath}
                  </span>
                </div>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </section>
  )
}
