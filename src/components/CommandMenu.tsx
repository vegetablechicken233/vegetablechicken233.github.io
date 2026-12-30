import { useEffect } from 'react'
import { useLocation } from 'wouter'
import {
  Archive,
  BookOpen,
  Copy,
  ExternalLink,
  FileText,
  Languages,
  Moon,
  Rss,
  Sun,
  User,
} from 'lucide-react'
import { SITE_PROFILE } from '@content/profile'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getCopy } from '@/lib/i18n'
import type { BlogPost } from '@/lib/content'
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
  posts: BlogPost[]
}

export function CommandMenu({ open, onOpenChange, posts }: CommandMenuProps) {
  const { locale, toggleLocale, theme, toggleTheme } = useAppPreferences()
  const copy = getCopy(locale)
  const [, setLocation] = useLocation()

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

  const go = (path: string) => {
    onOpenChange(false)
    setLocation(path)
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Search"
      description={copy.command.placeholder}
      className="max-w-xl rounded-xl border border-border-strong bg-popover shadow-[0_24px_60px_-18px_rgba(0,0,0,0.35)]"
    >
      <CommandInput placeholder={copy.command.placeholder} />
      <CommandList className="max-h-[380px]">
        <CommandEmpty>{copy.command.empty}</CommandEmpty>

        <CommandGroup heading={copy.command.groups.posts}>
          {posts.map((post) => (
            <CommandItem
              key={post.slug}
              value={`${post.title} ${post.subtitle} ${post.summary} ${post.tags.join(' ')}`}
              onSelect={() => go(`/posts/${post.slug}`)}
            >
              <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium">{post.title}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {post.date} · {copy.categories[post.category]}
                </span>
              </div>
              <CommandShortcut>{post.readingTime}</CommandShortcut>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading={copy.command.groups.pages}>
          <CommandItem value="writing home posts 文章 首页" onSelect={() => go('/')}>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
            <span>{copy.nav.writing}</span>
            <CommandShortcut>/</CommandShortcut>
          </CommandItem>
          <CommandItem value="archive tags timeline 归档 标签" onSelect={() => go('/archive')}>
            <Archive className="h-4 w-4 text-muted-foreground" />
            <span>{copy.nav.archive}</span>
            <CommandShortcut>/archive</CommandShortcut>
          </CommandItem>
          <CommandItem value="about bio links 关于" onSelect={() => go('/about')}>
            <User className="h-4 w-4 text-muted-foreground" />
            <span>{copy.nav.about}</span>
            <CommandShortcut>/about</CommandShortcut>
          </CommandItem>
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
            <Languages className="h-4 w-4 text-muted-foreground" />
            <span>{copy.command.actions.toggleLang}</span>
            <CommandShortcut>{locale === 'zh' ? 'EN' : '中文'}</CommandShortcut>
          </CommandItem>

          <CommandItem
            value="theme dark light appearance 浅色 深色 主题"
            onSelect={() => {
              toggleTheme()
              onOpenChange(false)
            }}
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4 text-muted-foreground" />
            ) : (
              <Sun className="h-4 w-4 text-muted-foreground" />
            )}
            <span>{copy.command.actions.toggleTheme}</span>
            <CommandShortcut>{theme === 'light' ? 'Dark' : 'Light'}</CommandShortcut>
          </CommandItem>

          <CommandItem
            value="copy site url link 链接 复制"
            onSelect={() => {
              navigator.clipboard?.writeText(SITE_PROFILE.siteUrl).catch(() => {})
              onOpenChange(false)
            }}
          >
            <Copy className="h-4 w-4 text-muted-foreground" />
            <span>{copy.command.actions.copySiteUrl}</span>
          </CommandItem>

          <CommandItem
            value="rss feed xml 订阅"
            onSelect={() => {
              onOpenChange(false)
              window.open(SITE_PROFILE.rssPath, '_blank', 'noopener,noreferrer')
            }}
          >
            <Rss className="h-4 w-4 text-muted-foreground" />
            <span>{copy.command.actions.openRss}</span>
            <CommandShortcut>/rss.xml</CommandShortcut>
          </CommandItem>

          <CommandItem
            value="github repository profile"
            onSelect={() => {
              onOpenChange(false)
              window.open(SITE_PROFILE.githubUrl, '_blank', 'noopener,noreferrer')
            }}
          >
            <ExternalLink className="h-4 w-4 text-muted-foreground" />
            <span>{copy.command.actions.openGithub}</span>
            <CommandShortcut>@{SITE_PROFILE.githubUsername}</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>

      <div className="flex items-center justify-between border-t border-border bg-[var(--surface-subtle)] px-3 py-2 font-mono text-[11px] text-muted-foreground">
        <span>{copy.command.footerNav}</span>
        <span>{SITE_PROFILE.name}</span>
      </div>
    </CommandDialog>
  )
}
