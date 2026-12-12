import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { assetUrl, config } from './catalog'
import { useStoreLang } from './language-context'

export function SupportModal({ onClose }: { onClose: () => void }) {
  const { t } = useStoreLang()
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'Tab') {
        event.preventDefault()
        closeRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.support.title}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0a211c]/82 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-[360px] overflow-y-auto rounded-2xl border border-store-line bg-store-cream p-4 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="absolute end-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-store-line bg-store-cream text-store-ink/60 transition-colors hover:text-store-ink"
          aria-label={t.support.close}
        >
          <X size={15} />
        </button>

        <p className="pe-9 text-[15px] font-semibold text-store-ink">{t.support.title}</p>
        <p className="mt-1 text-[12px] leading-6 text-store-ink/55">{t.support.line}</p>

        <div className="mt-4 flex justify-center rounded-xl border border-store-line bg-white p-2">
          <img
            src={assetUrl(config.donationQr)}
            alt="Alipay"
            className="max-h-[58vh] w-auto rounded-lg object-contain"
          />
        </div>

        <div className="mt-3 space-y-1 text-center text-[11px] leading-5 text-store-ink/55">
          <p>
            {t.support.accountLabel}: <bdi>{config.donationAccount}</bdi>
          </p>
          <p>{t.support.scanHint}</p>
        </div>
      </div>
    </div>
  )
}
