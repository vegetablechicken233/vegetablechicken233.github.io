import { useEffect, useMemo, useState } from 'react'
import { Route, Switch, useLocation } from 'wouter'
import { MotionConfig } from 'motion/react'
import { AppPreferencesProvider, useAppPreferences } from '@/context/AppPreferencesContext'
import { getPosts } from '@/lib/content'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { CommandMenu } from '@/components/CommandMenu'
import { HomePage } from '@/pages/HomePage'
import { PostPage } from '@/pages/PostPage'
import { ArchivePage } from '@/pages/ArchivePage'
import { AboutPage } from '@/pages/AboutPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

function ScrollToTop() {
  const [location] = useLocation()

  useEffect(() => {
    if (!window.location.hash) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }
  }, [location])

  return null
}

function BlogShell() {
  const { locale } = useAppPreferences()
  const [commandOpen, setCommandOpen] = useState(false)
  const posts = useMemo(() => getPosts(locale), [locale])

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-background text-foreground transition-colors duration-200">
        <ScrollToTop />
        <Navbar onOpenCommand={() => setCommandOpen(true)} />

        <main className="flex-1">
          <Switch>
            <Route path="/" component={HomePage} />
            <Route path="/posts/:slug" component={PostPage} />
            <Route path="/archive" component={ArchivePage} />
            <Route path="/about" component={AboutPage} />
            <Route component={NotFoundPage} />
          </Switch>
        </main>

        <Footer />

        <CommandMenu
          open={commandOpen}
          onOpenChange={setCommandOpen}
          posts={posts}
        />
      </div>
    </MotionConfig>
  )
}

export default function App() {
  return (
    <AppPreferencesProvider>
      <BlogShell />
    </AppPreferencesProvider>
  )
}
