import { useEffect } from 'react'
import { Link } from 'wouter'
import { ArrowLeft } from 'lucide-react'
import { SITE_PROFILE } from '@content/profile'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getCopy } from '@/lib/i18n'

export function NotFoundPage() {
  const { locale } = useAppPreferences()
  const copy = getCopy(locale)

  useEffect(() => {
    document.title = `404 · ${SITE_PROFILE.name}`
  }, [])

  return (
    <div className="mx-auto max-w-[700px] px-4 py-24 sm:px-6">
      <h1 className="font-mono text-[20px] font-semibold text-foreground">
        {copy.notFound.title}
      </h1>
      <p className="mt-3 text-[15px] text-muted-foreground">
        {copy.notFound.description}
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium text-[var(--signal)] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{copy.notFound.backHome}</span>
      </Link>
    </div>
  )
}
