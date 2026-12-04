import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { assetUrl } from './catalog'
import { useStoreLang } from './language-context'

interface PreviewLightboxProps {
  images: string[]
  pageNumbers: number[]
  index: number
  title: string
  onIndex: (index: number) => void
  onClose: () => void
}

export function PreviewLightbox({
  images,
  pageNumbers,
  index,
  title,
  onIndex,
  onClose,
}: PreviewLightboxProps) {
  const { t } = useStoreLang()
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') onIndex((index + 1) % images.length)
      if (event.key === 'ArrowLeft') onIndex((index - 1 + images.length) % images.length)
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [images.length, index, onClose, onIndex])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex flex-col bg-[#0a211c]/94 backdrop-blur-sm"
      onClick={onClose}
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3 text-[#f7f2e7] sm:px-6">
        <p className="truncate text-[12px] text-[#f7f2e7]/70">
          {title} · {t.detail.pageLabel.replace('{page}', String(pageNumbers[index] ?? ''))}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#f7f2e7]/25 text-[#f7f2e7] transition-colors hover:bg-[#f7f2e7]/10"
          aria-label={t.lightbox.close}
        >
          <X size={17} />
        </button>
      </div>

      <div className="flex flex-1 items-center justify-center gap-3 px-3 pb-4 sm:gap-5 sm:px-6">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            onIndex((index - 1 + images.length) % images.length)
          }}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#f7f2e7]/25 text-[#f7f2e7] transition-colors hover:bg-[#f7f2e7]/10"
          aria-label={t.lightbox.prev}
        >
          <ChevronLeft size={20} className="rtl:rotate-180" />
        </button>

        <div
          className="flex min-w-0 flex-1 items-center justify-center"
          onClick={(event) => event.stopPropagation()}
        >
          <img
            src={assetUrl(images[index])}
            alt={`${title} — ${t.detail.pageLabel.replace('{page}', String(pageNumbers[index] ?? ''))}`}
            className="max-h-[78vh] min-h-0 max-w-full rounded-lg object-contain shadow-2xl"
          />
        </div>

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            onIndex((index + 1) % images.length)
          }}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#f7f2e7]/25 text-[#f7f2e7] transition-colors hover:bg-[#f7f2e7]/10"
          aria-label={t.lightbox.next}
        >
          <ChevronRight size={20} className="rtl:rotate-180" />
        </button>
      </div>

      <div className="flex justify-center gap-1.5 pb-5">
        {images.map((image, dotIndex) => (
          <button
            key={image}
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              onIndex(dotIndex)
            }}
            aria-label={t.detail.pageLabel.replace('{page}', String(pageNumbers[dotIndex] ?? ''))}
            className={`h-1.5 rounded-full transition-all ${
              dotIndex === index ? 'w-6 bg-[#b98a3c]' : 'w-1.5 bg-[#f7f2e7]/35'
            }`}
          />
        ))}
      </div>
    </div>
  )
}
