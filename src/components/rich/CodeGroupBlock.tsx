import { useId, useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { Check, Copy } from 'lucide-react'
import hljs from 'highlight.js'
import { useAppPreferences } from '@/context/AppPreferencesContext'
import { getCopy } from '@/lib/i18n'
import type { CodeGroupItem } from '@/lib/rich-markdown'

interface CodeGroupBlockProps {
  items: CodeGroupItem[]
}

function highlightCode(code: string, language: string): string {
  const lang = language.trim().toLowerCase()
  if (lang && lang !== 'text' && lang !== 'plain' && hljs.getLanguage(lang)) {
    try {
      return hljs.highlight(code, { language: lang }).value
    } catch {
      // fall through
    }
  }
  return code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export function CodeGroupBlock({ items }: CodeGroupBlockProps) {
  const { locale } = useAppPreferences()
  const copy = getCopy(locale)
  const [activeIdx, setActiveIdx] = useState(0)
  const [copied, setCopied] = useState(false)
  const groupId = useId()

  if (items.length === 0) return null
  const safeIdx = Math.min(activeIdx, items.length - 1)
  const current = items[safeIdx]

  const highlightedHtml = useMemo(
    () => highlightCode(current.code, current.language),
    [current.code, current.language]
  )

  const handleCopy = () => {
    navigator.clipboard?.writeText(current.code).catch(() => {})
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div
      data-rich-component="code-group"
      className="md-code-block my-6 overflow-hidden rounded-xl border border-white/10 bg-[#121317] shadow-[0_12px_32px_-18px_rgba(0,0,0,0.45)]"
    >
      {/* Minimal Mac-style header with spring-animated file/variant tabs */}
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] bg-white/[0.025] px-3.5 py-2">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="hidden shrink-0 items-center gap-1.5 sm:flex" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-white/15" />
            <span className="h-2 w-2 rounded-full bg-white/15" />
            <span className="h-2 w-2 rounded-full bg-white/15" />
          </span>

          <div
            role="tablist"
            className="flex min-w-0 items-center gap-1 overflow-x-auto"
          >
            {items.map((item, idx) => {
              const active = idx === safeIdx
              return (
                <button
                  key={`${item.title}-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveIdx(idx)
                    setCopied(false)
                  }}
                  className={`relative shrink-0 cursor-pointer rounded-md px-2.5 py-1 font-mono text-[11.5px] transition-colors focus:outline-none ${
                    active ? 'text-white' : 'text-[#9699A3] hover:text-[#D5D7E0]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={`code-group-tab-${groupId}`}
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-md border border-white/12 bg-white/[0.09]"
                    />
                  )}
                  <span className="relative z-10 whitespace-nowrap">
                    {item.title}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-[#C8CBD4] transition-colors hover:bg-white/12 hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-[#66C4A2]" />
              <span>{copy.post.copiedCode}</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>{copy.post.copyCode}</span>
            </>
          )}
        </button>
      </div>

      {/* Syntax highlighted code body */}
      <pre className="!m-0 overflow-x-auto px-4.5 py-4 font-mono text-[0.825rem] leading-[1.68] text-[#E7E5DE]">
        <code
          className={`hljs language-${current.language}`}
          dangerouslySetInnerHTML={{ __html: highlightedHtml }}
        />
      </pre>
    </div>
  )
}
