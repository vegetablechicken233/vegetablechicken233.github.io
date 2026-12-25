import { useCallback, useMemo, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { SITE_PROFILE } from '@content/profile'
import { AppPreferencesProvider, useAppPreferences } from '@/context/AppPreferencesContext'
import { getMethodologyArticles, getProjects } from '@/lib/content'
import { Navbar } from '@/components/Navbar'
import { CommandMenu } from '@/components/CommandMenu'
import { HeroSection } from '@/components/sections/HeroSection'
import { MethodologySection } from '@/components/sections/MethodologySection'
import { ProjectsSection } from '@/components/sections/ProjectsSection'
import { CapabilitiesSection } from '@/components/sections/CapabilitiesSection'
import { ContactFooter } from '@/components/sections/ContactFooter'

function HomeShell() {
  const { locale } = useAppPreferences()
  const [commandOpen, setCommandOpen] = useState(false)
  const [activeArticleSlug, setActiveArticleSlug] = useState<string | null>(null)
  const [activeProjectSlug, setActiveProjectSlug] = useState<string | null>(null)
  const [copiedEmail, setCopiedEmail] = useState(false)

  const articles = useMemo(() => getMethodologyArticles(locale), [locale])
  const projects = useMemo(() => getProjects(locale), [locale])

  const handleCopyEmail = useCallback(() => {
    navigator.clipboard?.writeText(SITE_PROFILE.email).catch(() => {})
    setCopiedEmail(true)
    window.setTimeout(() => setCopiedEmail(false), 2200)
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <div className="paper-grain relative min-h-screen bg-background text-foreground transition-colors duration-200">
        <Navbar onOpenCommand={() => setCommandOpen(true)} />

        <main>
          <HeroSection onOpenCommand={() => setCommandOpen(true)} />
          <MethodologySection
            articles={articles}
            activeArticleSlug={activeArticleSlug}
            onOpenArticle={setActiveArticleSlug}
          />
          <ProjectsSection
            projects={projects}
            activeProjectSlug={activeProjectSlug}
            onOpenProject={setActiveProjectSlug}
          />
          <CapabilitiesSection
            articles={articles}
            projects={projects}
            onOpenArticle={setActiveArticleSlug}
            onOpenProject={setActiveProjectSlug}
          />
        </main>

        <ContactFooter
          copied={copiedEmail}
          onCopyEmail={handleCopyEmail}
          onOpenCommand={() => setCommandOpen(true)}
        />

        <CommandMenu
          open={commandOpen}
          onOpenChange={setCommandOpen}
          articles={articles}
          projects={projects}
          onSelectArticle={setActiveArticleSlug}
          onSelectProject={setActiveProjectSlug}
          onCopyEmail={handleCopyEmail}
        />
      </div>
    </MotionConfig>
  )
}

export default function App() {
  return (
    <AppPreferencesProvider>
      <HomeShell />
    </AppPreferencesProvider>
  )
}
