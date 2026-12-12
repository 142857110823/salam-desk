import { CheckCircle2, Copy, Download, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import downloadLinks from '../data/download-links.json'
import { assetUrl, config, formatPrice, titleFor } from './catalog'
import { useStoreLang } from './language-context'
import type { StoreBook } from './types'

const links = downloadLinks as Record<string, string>

function createOrderCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = new Uint8Array(6)
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes)
  } else {
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256)
  }
  return `SD-${Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join('')}`
}

async function copyText(text: string): Promise<void> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return
    }
  } catch {
    // fall through to the legacy path when clipboard permission is denied
  }
  const area = document.createElement('textarea')
  area.value = text
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  document.execCommand('copy')
  area.remove()
}

interface CheckoutModalProps {
  book: StoreBook
  members: StoreBook[]
  onClose: () => void
}

export function CheckoutModal({ book, members, onClose }: CheckoutModalProps) {
  const { lang, t } = useStoreLang()
  const [orderCode] = useState(() => {
    const key = `salam-order-${book.id}`
    try {
      const existing = window.sessionStorage.getItem(key)
      if (existing) return existing
      const code = createOrderCode()
      window.sessionStorage.setItem(key, code)
      return code
    } catch {
      return createOrderCode()
    }
  })
  const [revealed, setRevealed] = useState(false)
  const [copied, setCopied] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  const title = titleFor(book, lang)
  const targets = book.kind === 'bundle' && members.length ? members : [book]
  const orderText = useMemo(
    () => `${t.checkout.orderLabel}: ${orderCode}\n${title}\n${formatPrice(book.priceSar)} ${t.card.currency}`,
    [book.priceSar, orderCode, t.card.currency, t.checkout.orderLabel, title],
  )
  const whatsapp = (config.whatsappE164 || '').replace(/\D/g, '')
  const whatsappHref = whatsapp
    ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(orderText)}`
    : ''

  useEffect(() => {
    closeRef.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])',
        )
        if (!focusable.length) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  const handleCopy = () => {
    copyText(orderText)
      .then(() => {
        setCopied(true)
        window.setTimeout(() => setCopied(false), 2200)
      })
      .catch(() => undefined)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.checkout.title}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0a211c]/85 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="relative max-h-[92vh] w-full max-w-[420px] overflow-y-auto rounded-2xl border border-store-line bg-store-cream p-4 shadow-2xl sm:p-5"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="absolute end-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-store-line bg-store-cream text-store-ink/60 transition-colors hover:text-store-ink"
          aria-label={t.checkout.close}
        >
          <X size={15} />
        </button>

        <p className="pe-9 text-[15px] font-semibold text-store-ink">{t.checkout.title}</p>
        <p className="mt-1 pe-9 text-[12px] leading-6 text-store-ink/55">{title}</p>

        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-store-line bg-white px-3 py-2">
          <span className="text-[11px] text-store-ink/45">{t.detail.price}</span>
          <span className="text-[18px] font-semibold text-store-palm">
            {formatPrice(book.priceSar)}
            <span className="ms-1 text-[11px] font-medium text-store-ink/45">{t.card.currency}</span>
          </span>
        </div>

        <div className="mt-3 flex justify-center rounded-xl border border-store-line bg-white p-2">
          <img
            src={assetUrl(config.donationQr)}
            alt="Alipay"
            className="max-h-[34vh] w-auto rounded-lg object-contain"
          />
        </div>

        <div className="mt-3 space-y-1 text-center text-[11px] leading-5 text-store-ink/55">
          <p>{t.checkout.intro}</p>
          <p>
            {t.support.accountLabel}: <bdi>{config.donationAccount}</bdi>
          </p>
          <p className="text-store-ink/40">{t.checkout.amountNote}</p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-dashed border-store-brass/45 bg-store-brass-soft/40 px-3 py-2">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.12em] text-store-ink/40">{t.checkout.orderLabel}</p>
            <p className="mt-0.5 font-mono text-[14px] font-semibold tracking-wide text-store-ink" dir="ltr">
              {orderCode}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-store-line bg-white px-3 py-1.5 text-[11px] font-medium text-store-ink/70 transition-colors hover:text-store-palm"
          >
            <Copy size={12} />
            {copied ? t.checkout.copied : t.checkout.copy}
          </button>
        </div>

        {revealed ? (
          <div className="mt-4 rounded-xl border border-store-line bg-white p-3">
            <p className="text-[11px] leading-5 text-store-ink/55">{t.checkout.honesty}</p>
            {book.kind === 'bundle' ? (
              <p className="mt-2 text-[11px] leading-5 text-store-ink/45">{t.checkout.bundleNote}</p>
            ) : null}
            <div className="mt-3 space-y-2">
              {targets.map((target) => {
                const url = links[target.id]
                if (!url) {
                  return (
                    <p
                      key={target.id}
                      className="rounded-lg border border-dashed border-store-line px-3 py-2 text-[11px] text-store-ink/45"
                    >
                      {t.checkout.downloadPending}
                    </p>
                  )
                }
                return (
                  <a
                    key={target.id}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="store-btn-primary w-full justify-center"
                  >
                    <Download size={15} />
                    {targets.length > 1 ? titleFor(target, lang) : t.checkout.download}
                  </a>
                )
              })}
            </div>
            {whatsappHref ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-store-line px-3 py-2 text-[11px] font-medium text-store-ink/60 transition-colors hover:text-store-palm"
              >
                {t.checkout.whatsapp}
              </a>
            ) : (
              <button
                type="button"
                onClick={handleCopy}
                className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-store-line px-3 py-2 text-[11px] font-medium text-store-ink/60 transition-colors hover:text-store-palm"
              >
                <Copy size={12} />
                {copied ? t.checkout.copied : t.checkout.copy}
              </button>
            )}
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="store-btn-primary mt-4 w-full justify-center"
            >
              <CheckCircle2 size={16} />
              {t.checkout.paid}
            </button>
            <p className="mt-2 text-center text-[10px] leading-5 text-store-ink/40">{t.checkout.honesty}</p>
          </>
        )}
      </div>
    </div>
  )
}
