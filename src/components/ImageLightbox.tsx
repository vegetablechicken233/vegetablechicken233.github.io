import { useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'

interface ImageLightboxProps {
  src: string | null
  alt: string
  onClose: () => void
  closeLabel: string
}

function parseMermaidToken(src: string | null): { theme: 'light' | 'dark'; svg: string } | null {
  if (!src || !src.startsWith('mermaid-svg://')) return null
  const rest = src.slice('mermaid-svg://'.length)
  const sep = rest.indexOf('::')
  if (sep === -1) return null
  const theme = rest.slice(0, sep) === 'dark' ? 'dark' : 'light'
  const svg = rest.slice(sep + 2)
  return { theme, svg }
}

export function ImageLightbox({ src, alt, onClose, closeLabel }: ImageLightboxProps) {
  useEffect(() => {
    if (!src) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [src, onClose])

  const mermaidPayload = parseMermaidToken(src)
  const isDarkFrame = mermaidPayload?.theme === 'dark'
  const isSvgFile = typeof src === 'string' && src.endsWith('.svg')

  return (
    <AnimatePresence>
      {src && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={alt || 'Image preview'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-md sm:p-8"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="fixed top-4 right-4 z-50 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/60 text-white/90 transition-colors hover:bg-white/15"
          >
            <X className="h-4 w-4" />
          </button>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] max-w-[92vw] flex-col items-center gap-3"
          >
            <div
              className={`overflow-auto rounded-xl border p-4 shadow-2xl ${
                isDarkFrame
                  ? 'border-white/12 bg-[#111114]'
                  : 'border-white/15 bg-white'
              }`}
            >
              {mermaidPayload ? (
                <div
                  className="mermaid-svg-host min-w-[min(78vw,760px)] max-w-[86vw] max-h-[78vh]"
                  dangerouslySetInnerHTML={{ __html: mermaidPayload.svg }}
                />
              ) : (
                <img
                  src={src}
                  alt={alt}
                  className={`max-h-[80vh] max-w-[88vw] rounded-lg object-contain ${
                    isSvgFile ? 'w-[min(86vw,1120px)]' : ''
                  }`}
                />
              )}
            </div>
            {alt && (
              <p className="max-w-2xl text-center text-[13px] text-white/80">
                {alt}
              </p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
