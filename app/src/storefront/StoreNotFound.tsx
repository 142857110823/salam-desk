import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useStoreLang } from './language-context'

export function StoreNotFound() {
  const { rtl, t } = useStoreLang()

  return (
    <div className="mx-auto flex min-h-[62vh] max-w-2xl flex-col items-center justify-center px-5 text-center">
      <p className="text-[11px] font-medium tracking-[0.24em] text-store-brass">404</p>
      <h1
        className={`mt-3 text-[30px] font-semibold tracking-tight text-store-ink ${
          rtl ? 'font-display-ar' : 'font-display-latin'
        }`}
      >
        {t.notFound.title}
      </h1>
      <p className="mt-3 text-[14px] leading-7 text-store-ink/55">{t.notFound.body}</p>
      <Link to="/" className="store-btn-primary mt-7">
        <ArrowLeft size={16} className="rtl:rotate-180" />
        {t.notFound.cta}
      </Link>
    </div>
  )
}
