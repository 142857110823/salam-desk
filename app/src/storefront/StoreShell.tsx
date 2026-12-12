import { BookOpen, Heart, Info, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useStoreLang } from './language-context'
import { SupportWidget } from './SupportWidget'
import type { StoreLang } from './types'

const languageOptions: { value: StoreLang; label: string }[] = [
  { value: 'ar', label: 'العربية' },
  { value: 'en', label: 'EN' },
  { value: 'zh', label: '中文' },
]

function BrandMark() {
  return (
    <span className="store-brand-mark" aria-hidden="true">
      <span className="font-display-ar">س</span>
    </span>
  )
}

export function StoreShell() {
  const { lang, setLang, t, rtl } = useStoreLang()
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const goToSection = (id: string) => {
    setMenuOpen(false)
    if (location.pathname !== '/') {
      navigate('/')
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 120)
      return
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const navItems = [
    { id: 'library', label: t.navLibrary },
    { id: 'categories', label: t.navCategories },
    { id: 'how', label: t.navAbout },
    { id: 'donation', label: t.navDonation },
  ]

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      lang={lang}
      className={`store min-h-dvh bg-store-paper text-store-ink ${
        rtl ? 'font-store-ar' : 'font-store-latin'
      }`}
    >
      <div className="store-disclaimer">
        <div className="mx-auto flex max-w-6xl items-center justify-center gap-1.5 px-4 py-1.5 text-center text-[10px] leading-4 sm:text-[11px]">
          <Info size={11} className="shrink-0 opacity-70" />
          <span className="line-clamp-2">{t.disclaimer}</span>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-store-line/80 bg-store-paper/92 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link to="/" className="flex items-center gap-3" aria-label={t.brand}>
            <BrandMark />
            <span className="leading-tight">
              <span className="block whitespace-nowrap text-[14px] font-semibold tracking-tight sm:text-[16px]">
                {t.brand}
              </span>
              <span className="hidden text-[10px] tracking-[0.18em] text-store-ink/45 sm:block">
                {t.brandLatin}
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label={t.footer.navigate}>
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => goToSection(item.id)}
                className="rounded-full px-4 py-2 text-[13px] font-medium text-store-ink/65 transition-colors hover:bg-store-palm/5 hover:text-store-palm"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="store-lang-switch" role="group" aria-label={t.languageLabel}>
              {languageOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setLang(option.value)}
                  aria-pressed={lang === option.value}
                  className={`store-lang-option ${lang === option.value ? 'is-active' : ''}`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-store-line text-store-palm md:hidden"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </div>

        {menuOpen ? (
          <div className="border-t border-store-line bg-store-cream px-5 py-3 md:hidden">
            <div className="flex flex-col">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goToSection(item.id)}
                  className="flex items-center gap-2 rounded-xl px-2 py-3 text-start text-[14px] font-medium text-store-ink/75"
                >
                  {item.id === 'donation' ? <Heart size={15} /> : <BookOpen size={15} />}
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="mt-20 border-t border-store-line bg-store-palm text-[#f7f2e7]">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <div className="flex items-center gap-3">
                <span className="store-brand-mark store-brand-mark--light" aria-hidden="true">
                  <span className="font-display-ar">س</span>
                </span>
                <div>
                  <p className="text-[17px] font-semibold">{t.brand}</p>
                  <p className="text-[10px] tracking-[0.18em] text-[#f7f2e7]/50">{t.brandLatin}</p>
                </div>
              </div>
              <p className="mt-4 max-w-xs text-[13px] leading-7 text-[#f7f2e7]/65">{t.footer.tagline}</p>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f7f2e7]/40">
                {t.footer.navigate}
              </p>
              <div className="mt-3 flex flex-col items-start gap-2 text-[13px] text-[#f7f2e7]/70">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goToSection(item.id)}
                    className="transition-colors hover:text-[#f7f2e7]"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f7f2e7]/40">
                {t.footer.privacy} / {t.footer.terms}
              </p>
              <div className="mt-3 flex flex-col items-start gap-2 text-[13px] text-[#f7f2e7]/70">
                <Link to="/privacy" className="transition-colors hover:text-[#f7f2e7]">
                  {t.footer.privacy}
                </Link>
                <Link to="/terms" className="transition-colors hover:text-[#f7f2e7]">
                  {t.footer.terms}
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-[#f7f2e7]/10 pt-5 text-[11px] leading-6 text-[#f7f2e7]/45">
            <p>{t.footer.aiNote}</p>
            <p>{t.footer.paymentNote}</p>
            <p>{t.footer.rights}</p>
          </div>
        </div>
      </footer>

      <SupportWidget />
    </div>
  )
}
