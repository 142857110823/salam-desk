import { X } from 'lucide-react'
import { useState } from 'react'
import { useStoreLang } from './language-context'
import { SupportModal } from './SupportModal'

const HIDE_KEY = 'salam-support-hidden'

export function SupportWidget() {
  const { t } = useStoreLang()
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(() => {
    try {
      return window.sessionStorage.getItem(HIDE_KEY) === '1'
    } catch {
      return false
    }
  })

  if (hidden) return null

  const hide = () => {
    setHidden(true)
    try {
      window.sessionStorage.setItem(HIDE_KEY, '1')
    } catch {
      // 隐私模式下 sessionStorage 可能不可用
    }
  }

  return (
    <>
      <aside className="store-support-ad" aria-label={t.support.title}>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-start"
        >
          <span className="store-alipay-badge" aria-hidden="true">
            <span>支付宝</span>
            <span>Alipay</span>
          </span>
          <span className="store-support-copy min-w-0">
            <span className="block text-[12px] font-semibold leading-5 text-store-ink">
              {t.support.line}
            </span>
            <span className="mt-0.5 block text-[10px] text-store-ink/45">{t.support.title}</span>
          </span>
          <span className="store-support-short">{t.navDonation}</span>
        </button>
        <button
          type="button"
          onClick={hide}
          aria-label={t.support.close}
          className="store-support-close mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-store-ink/35 transition-colors hover:bg-store-palm/5 hover:text-store-ink"
        >
          <X size={13} />
        </button>
      </aside>

      {open ? <SupportModal onClose={() => setOpen(false)} /> : null}
    </>
  )
}
