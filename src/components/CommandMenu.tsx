import { useEffect } from 'react'
import {
  BookOpen,
  Compass,
  Copy,
  Cpu,
  ExternalLink,
  FolderKanban,
  Globe,
  Languages,
  Moon,
  Sun,
} from 'lucide-react'
import { SITE_PROFILE } from '@content/profile'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getCopy } from '@/lib/i18n'
import type { MethodologyArticle, ProjectItem } from '@/lib/content'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command'

interface CommandMenuProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  articles: MethodologyArticle[]
  projects: ProjectItem[]
  onSelectArticle: (slug: string) => void
  onSelectProject: (slug: string) => void
  onCopySiteUrl: () => void
}

export function CommandMenu({
  open,
  onOpenChange,
  articles,
  projects,
  onSelectArticle,
  onSelectProject,
  onCopySiteUrl,
}: CommandMenuProps) {
  const { locale, toggleLocale, theme, toggleTheme } = useAppPreferences()
  const copy = getCopy(locale)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        onOpenChange(!open)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onOpenChange])

  const jumpTo = (sectionId: string) => {
    onOpenChange(false)
    requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Instrument Command Palette"
      description={copy.command.placeholder}
      className="max-w-xl rounded-lg border border-[var(--border-strong)] bg-popover shadow-[0_24px_64px_-16px_rgba(0,0,0,0.45)]"
    >
      <div className="flex items-center justify-between border-b border-border bg-[var(--surface-panel)] px-3 py-1.5 font-mono text-[10.5px] tracking-wider text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--signal)]" />
          {SITE_PROFILE.name} · ⌘K
        </span>
        <span>
          {locale.toUpperCase()} · {theme.toUpperCase()}
        </span>
      </div>
      <CommandInput placeholder={copy.command.placeholder} />
      <CommandList className="max-h-[380px]">
        <CommandEmpty>{copy.command.empty}</CommandEmpty>

        <CommandGroup heading={copy.command.groups.navigation}>
          <CommandItem onSelect={() => jumpTo('hero')} value="hero overview 概览">
            <Compass className="text-[var(--signal)]" />
            <span>01 · {copy.nav.hero}</span>
            <CommandShortcut>#hero</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => jumpTo('methodology')} value="methodology ai 方法论">
            <BookOpen className="text-[var(--signal)]" />
            <span>02 · {copy.nav.methodology}</span>
            <CommandShortcut>#methodology</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => jumpTo('projects')} value="projects systems 核心项目 架构">
            <FolderKanban className="text-[var(--signal)]" />
            <span>03 · {copy.nav.projects}</span>
            <CommandShortcut>#projects</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => jumpTo('capabilities')} value="capabilities 工程能力 闭环">
            <Cpu className="text-[var(--signal)]" />
            <span>04 · {copy.nav.capabilities}</span>
            <CommandShortcut>#capabilities</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => jumpTo('contact')} value="contact github 交流">
            <Globe className="text-[var(--led-green)]" />
            <span>05 · {copy.nav.contact}</span>
            <CommandShortcut>#contact</CommandShortcut>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading={copy.command.groups.methodology}>
          {articles.map((article, idx) => (
            <CommandItem
              key={article.slug}
              value={`${article.title} ${article.summary} ${article.tags.join(' ')}`}
              onSelect={() => {
                onOpenChange(false)
                onSelectArticle(article.slug)
              }}
            >
              <span className="font-mono text-[10px] font-bold text-[var(--signal)]">
                M0{idx + 1}
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium">{article.title}</span>
                <span className="truncate text-xs text-muted-foreground">{article.subtitle}</span>
              </div>
              <CommandShortcut>{article.readingTime}</CommandShortcut>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading={copy.command.groups.projects}>
          {projects.map((project, idx) => (
            <CommandItem
              key={project.slug}
              value={`${project.title} ${project.tagline} ${project.techStack.join(' ')}`}
              onSelect={() => {
                onOpenChange(false)
                onSelectProject(project.slug)
              }}
            >
              <span className="font-mono text-[10px] font-bold text-[var(--signal)]">
                P0{idx + 1}
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium">{project.title}</span>
                <span className="truncate text-xs text-muted-foreground">{project.tagline}</span>
              </div>
              <CommandShortcut>{project.highlightMetric}</CommandShortcut>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading={copy.command.groups.actions}>
          <CommandItem
            value="language locale zh en 中英 双语 切换语言"
            onSelect={() => {
              toggleLocale()
              onOpenChange(false)
            }}
          >
            <Languages className="text-[var(--signal)]" />
            <span>{copy.command.actions.toggleLang}</span>
            <CommandShortcut>{locale === 'zh' ? '→ EN' : '→ ZH'}</CommandShortcut>
          </CommandItem>

          <CommandItem
            value="theme dark light appearance 浅色 深色 主题"
            onSelect={() => {
              toggleTheme()
              onOpenChange(false)
            }}
          >
            {theme === 'light' ? (
              <Moon className="text-[var(--signal)]" />
            ) : (
              <Sun className="text-[var(--signal)]" />
            )}
            <span>{copy.command.actions.toggleTheme}</span>
            <CommandShortcut>{theme === 'light' ? '→ DARK' : '→ LIGHT'}</CommandShortcut>
          </CommandItem>

          <CommandItem
            value="copy site url link 主页 链接 复制"
            onSelect={() => {
              onCopySiteUrl()
              onOpenChange(false)
            }}
          >
            <Copy className="text-[var(--led-green)]" />
            <span>{copy.command.actions.copySiteUrl}</span>
            <CommandShortcut>vegetablechicken233.github.io</CommandShortcut>
          </CommandItem>

          <CommandItem
            value="github repository profile 开源"
            onSelect={() => {
              onOpenChange(false)
              window.open(SITE_PROFILE.githubUrl, '_blank', 'noopener,noreferrer')
            }}
          >
            <ExternalLink className="text-muted-foreground" />
            <span>{copy.command.actions.openGithub}</span>
            <CommandShortcut>@{SITE_PROFILE.githubUsername}</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>

      <div className="flex items-center justify-between border-t border-border bg-[var(--surface-panel)] px-3 py-2 font-mono text-[10.5px] text-muted-foreground">
        <span>{copy.command.footerNav}</span>
        <span className="text-[var(--signal)]">@{SITE_PROFILE.githubUsername}</span>
      </div>
    </CommandDialog>
  )
}
