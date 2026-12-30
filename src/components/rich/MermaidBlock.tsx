import { useEffect, useId, useMemo, useState } from 'react'
import { AlertTriangle, Code2, Maximize2 } from 'lucide-react'
import { useAppPreferences, type ThemeMode } from '@/context/AppPreferencesContext'
import { getCopy } from '@/lib/i18n'

interface MermaidBlockProps {
  code: string
  caption?: string
  onImageClick?: (src: string, alt: string) => void
}

function getMermaidThemeVariables(theme: ThemeMode) {
  if (theme === 'dark') {
    return {
      darkMode: true,
      background: '#111114',
      primaryColor: '#1B1B22',
      primaryTextColor: '#F4F4F6',
      primaryBorderColor: '#3A3A47',
      secondaryColor: '#231917',
      secondaryTextColor: '#F4F4F6',
      secondaryBorderColor: '#E26541',
      tertiaryColor: '#161B19',
      tertiaryTextColor: '#E2E8F0',
      tertiaryBorderColor: '#2EA970',
      lineColor: '#7C7C8C',
      textColor: '#E4E4EB',
      mainBkg: '#1B1B22',
      nodeBorder: '#3A3A47',
      clusterBkg: '#141419',
      clusterBorder: '#2C2C36',
      titleColor: '#F4F4F6',
      edgeLabelBackground: '#111114',
      actorBkg: '#1B1B22',
      actorBorder: '#3E3E4C',
      actorTextColor: '#F4F4F6',
      actorLineColor: '#565666',
      signalColor: '#A1A1B0',
      signalTextColor: '#F4F4F6',
      labelBoxBkgColor: '#18181F',
      labelBoxBorderColor: '#353542',
      labelTextColor: '#E4E4EB',
      noteBkgColor: '#221A17',
      noteBorderColor: '#E26541',
      noteTextColor: '#F4E8E3',
      transitionColor: '#7C7C8C',
      transitionLabelColor: '#D2D2DA',
      fontFamily:
        '"Inter Variable", -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif',
      fontSize: '13px',
    }
  }

  return {
    darkMode: false,
    background: '#FFFFFF',
    primaryColor: '#F8F8FA',
    primaryTextColor: '#111113',
    primaryBorderColor: '#C8C8D2',
    secondaryColor: '#FDF4F1',
    secondaryTextColor: '#111113',
    secondaryBorderColor: '#D14D28',
    tertiaryColor: '#F1F9F5',
    tertiaryTextColor: '#111113',
    tertiaryBorderColor: '#1E8E5A',
    lineColor: '#71717A',
    textColor: '#27272A',
    mainBkg: '#F8F8FA',
    nodeBorder: '#C8C8D2',
    clusterBkg: '#FAFAFC',
    clusterBorder: '#DFDFE6',
    titleColor: '#111113',
    edgeLabelBackground: '#FFFFFF',
    actorBkg: '#F8F8FA',
    actorBorder: '#C8C8D2',
    actorTextColor: '#111113',
    actorLineColor: '#A1A1AA',
    signalColor: '#52525B',
    signalTextColor: '#111113',
    labelBoxBkgColor: '#F4F4F6',
    labelBoxBorderColor: '#D4D4DC',
    labelTextColor: '#27272A',
    noteBkgColor: '#FDF4F1',
    noteBorderColor: '#D14D28',
    noteTextColor: '#2C2C33',
    transitionColor: '#71717A',
    transitionLabelColor: '#3F3F46',
    fontFamily:
      '"Inter Variable", -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif',
    fontSize: '13px',
  }
}

function buildMermaidLightboxToken(svgMarkup: string, theme: ThemeMode): string {
  return `mermaid-svg://${theme}::${svgMarkup}`
}

let renderQueue: Promise<unknown> = Promise.resolve()

export function MermaidBlock({ code, caption, onImageClick }: MermaidBlockProps) {
  const { locale, theme } = useAppPreferences()
  const copy = getCopy(locale)
  const rawId = useId()
  const safeId = useMemo(
    () => `mermaid-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`,
    [rawId]
  )

  const [svg, setSvg] = useState<string>('')
  const [error, setError] = useState<string | null>(null)
  const [showSource, setShowSource] = useState(false)

  useEffect(() => {
    let cancelled = false
    const trimmed = code.trim()
    if (!trimmed) {
      setSvg('')
      setError('Empty Mermaid diagram')
      return
    }

    const job = renderQueue.then(async () => {
      if (cancelled) return
      try {
        const mod = await import('mermaid')
        const mermaid = mod.default
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: 'base',
          themeVariables: getMermaidThemeVariables(theme),
          flowchart: {
            curve: 'basis',
            padding: 14,
          },
          sequence: {
            useMaxWidth: true,
            actorMargin: 44,
            messageMargin: 32,
          },
        })
        const uniqueRenderId = `${safeId}-${theme}-${Date.now()}`
        const result = await mermaid.render(uniqueRenderId, trimmed)
        if (!cancelled) {
          setSvg(result.svg)
          setError(null)
        }
      } catch (err) {
        if (!cancelled) {
          setSvg('')
          setError(err instanceof Error ? err.message : String(err))
        }
      }
    })

    renderQueue = job.catch(() => {})
    return () => {
      cancelled = true
    }
  }, [code, theme, safeId])

  if (error) {
    return (
      <div
        data-rich-component="mermaid"
        data-state="error"
        className="my-6 overflow-hidden rounded-xl border border-[var(--tone-rose-border)] bg-[var(--tone-rose-bg)] p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[13.5px] font-medium text-[var(--tone-rose-fg)]">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{copy.post.rich.mermaid.renderError}</span>
          </div>
          <button
            type="button"
            onClick={() => setShowSource((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[var(--tone-rose-border)] bg-card px-2.5 py-1 font-mono text-[11px] text-foreground transition-colors hover:border-[var(--tone-rose-border-strong)]"
          >
            <Code2 className="h-3 w-3" />
            <span>
              {showSource
                ? copy.post.rich.mermaid.hideSource
                : copy.post.rich.mermaid.viewSource}
            </span>
          </button>
        </div>
        <p className="mt-2 font-mono text-[12px] leading-relaxed text-[var(--tone-rose-fg)]/90">
          {error}
        </p>
        {showSource && (
          <pre className="mt-3 overflow-x-auto rounded-lg border border-border bg-[#121317] p-3 font-mono text-[12px] leading-relaxed text-[#E7E5DE]">
            <code>{code}</code>
          </pre>
        )}
      </div>
    )
  }

  const handleEnlarge = () => {
    if (!svg || !onImageClick) return
    onImageClick(buildMermaidLightboxToken(svg, theme), caption || 'Mermaid Diagram')
  }

  return (
    <figure
      data-rich-component="mermaid"
      data-state={svg ? 'ready' : 'loading'}
      className="group relative my-6 overflow-hidden rounded-xl border border-border bg-card shadow-[var(--card-shadow)] transition-colors hover:border-border-strong"
    >
      <div className="flex items-center justify-between border-b border-border/75 bg-[var(--surface-subtle)]/70 px-3.5 py-2">
        <span className="font-mono text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
          Mermaid
        </span>
        {svg && onImageClick && (
          <button
            type="button"
            onClick={handleEnlarge}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-card px-2 py-0.5 font-mono text-[11px] text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
          >
            <Maximize2 className="h-3 w-3" />
            <span>{copy.post.rich.mermaid.enlarge}</span>
          </button>
        )}
      </div>

      {svg ? (
        <div
          role={onImageClick ? 'button' : undefined}
          tabIndex={onImageClick ? 0 : undefined}
          onClick={onImageClick ? handleEnlarge : undefined}
          onKeyDown={
            onImageClick
              ? (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    handleEnlarge()
                  }
                }
              : undefined
          }
          title={onImageClick ? copy.post.rich.mermaid.enlarge : undefined}
          className={`mermaid-svg-host overflow-x-auto p-4 sm:p-6 ${
            onImageClick ? 'cursor-zoom-in' : ''
          }`}
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div className="flex items-center justify-center px-4 py-12 font-mono text-[12px] text-muted-foreground">
          {copy.post.rich.mermaid.rendering}
        </div>
      )}
    </figure>
  )
}
