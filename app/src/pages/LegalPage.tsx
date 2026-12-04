import { ArrowLeft, FileText, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { config } from '../storefront/catalog'
import { useStoreLang } from '../storefront/language-context'

type LegalKind = 'privacy' | 'terms'

export function LegalPage({ kind }: { kind: LegalKind }) {
  const { rtl, t } = useStoreLang()
  const paragraphs = kind === 'privacy' ? t.legal.privacy : t.legal.terms
  const title = kind === 'privacy' ? t.legal.privacyTitle : t.legal.termsTitle
  const Icon = kind === 'privacy' ? ShieldCheck : FileText

  return (
    <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-[12px] font-medium text-store-ink/50 transition-colors hover:text-store-palm"
      >
        <ArrowLeft size={14} className="rtl:rotate-180" />
        {t.legal.back}
      </Link>

      <div className="mt-8 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-store-palm/5 text-store-palm">
          <Icon size={20} />
        </span>
        <div>
          <h1
            className={`text-[28px] font-semibold tracking-tight text-store-ink ${
              rtl ? 'font-display-ar' : 'font-display-latin'
            }`}
          >
            {title}
          </h1>
          <p className="mt-1 text-[11px] text-store-ink/40">{t.legal.updated}</p>
        </div>
      </div>

      <div className="mt-7 space-y-3">
        {paragraphs.map((paragraph) => (
          <p
            key={paragraph}
            className="rounded-xl border border-store-line bg-store-cream px-4 py-3.5 text-[13px] leading-7 text-store-ink/65"
          >
            {paragraph}
          </p>
        ))}
      </div>

      <div className="mt-6 rounded-xl border border-store-brass/30 bg-store-brass-soft/50 px-4 py-3 text-[12px] leading-6 text-[#6d4a12]">
        {config.contactEmail ? (
          <a href={`mailto:${config.contactEmail}`} className="font-medium underline underline-offset-4">
            {config.contactEmail}
          </a>
        ) : (
          t.legal.contactPending
        )}
      </div>
    </div>
  )
}
