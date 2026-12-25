import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { Locale } from '@content/profile'

export type ThemeMode = 'light' | 'dark'

interface AppPreferencesContextValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  toggleLocale: () => void
  theme: ThemeMode
  setTheme: (theme: ThemeMode) => void
  toggleTheme: () => void
}

const AppPreferencesContext = createContext<AppPreferencesContextValue | null>(null)

function getInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'zh'
  try {
    const saved = localStorage.getItem('site-lang')
    if (saved === 'en' || saved === 'zh') return saved
  } catch {
    // ignore storage failures
  }
  return 'zh'
}

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light'
  try {
    const saved = localStorage.getItem('site-theme-v2')
    if (saved === 'dark' || saved === 'light') return saved
  } catch {
    // ignore storage failures
  }
  return 'light'
}

export function AppPreferencesProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale)
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme)

  useEffect(() => {
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en'
    try {
      localStorage.setItem('site-lang', locale)
    } catch {
      // ignore
    }
  }, [locale])

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.classList.toggle('light', theme === 'light')
    const metaTheme = document.querySelector('meta[name="theme-color"]')
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#121316' : '#F5F4F0')
    }
    try {
      localStorage.setItem('site-theme-v2', theme)
    } catch {
      // ignore
    }
  }, [theme])

  const setLocale = useCallback((next: Locale) => setLocaleState(next), [])
  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => (prev === 'zh' ? 'en' : 'zh'))
  }, [])

  const setTheme = useCallback((next: ThemeMode) => setThemeState(next), [])
  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'))
  }, [])

  const value = useMemo(
    () => ({ locale, setLocale, toggleLocale, theme, setTheme, toggleTheme }),
    [locale, setLocale, toggleLocale, theme, setTheme, toggleTheme]
  )

  return <AppPreferencesContext.Provider value={value}>{children}</AppPreferencesContext.Provider>
}

export function useAppPreferences() {
  const ctx = useContext(AppPreferencesContext)
  if (!ctx) {
    throw new Error('useAppPreferences must be used within AppPreferencesProvider')
  }
  return ctx
}
