import {
  ArrowLeft,
  Download,
  ScanLine,
  Search,
  ShieldCheck,
  Sparkles,
  UserX,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { BookCard } from './BookCard'
import { BookCover } from './BookCover'
import {
  assetUrl,
  books,
  categories,
  config,
  countByCategory,
  formatBookCount,
  totalPageCount,
} from './catalog'
import { useStoreLang } from './language-context'
import { SupportModal } from './SupportModal'

const PAGE_SIZE = 48

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export function StoreHome() {
  const { lang, rtl, t } = useStoreLang()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [supportOpen, setSupportOpen] = useState(false)

  const heroBooks = useMemo(() => {
    const featured = books.filter((book) => book.category.key === 'classics' && book.title.ar)
    return (featured.length >= 3 ? featured : books).slice(0, 3)
  }, [])
  const totalPages = totalPageCount()

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return books.filter((book) => {
      if (category !== 'all' && book.category.key !== category) return false
      if (!needle) return true
      return [
        book.title.ar,
        book.title.en,
        book.title.zh,
        book.category.ar,
        book.category.en,
        book.category.zh,
      ]
        .join(' ')
        .toLowerCase()
        .includes(needle)
    })
  }, [query, category])

  const visible = filtered.slice(0, visibleCount)

  const updateQuery = (value: string) => {
    setQuery(value)
    setVisibleCount(PAGE_SIZE)
  }

  const updateCategory = (key: string) => {
    setCategory(key)
    setVisibleCount(PAGE_SIZE)
  }

  const clearFilters = () => {
    setQuery('')
    setCategory('all')
    setVisibleCount(PAGE_SIZE)
  }

  return (
    <>
      <section className="relative overflow-hidden border-b border-store-line">
        <div className="store-pattern absolute inset-0" aria-hidden="true" />
        <div
          className="absolute inset-0 bg-gradient-to-b from-store-paper/30 via-store-paper/70 to-store-paper"
          aria-hidden="true"
        />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-5 pb-16 pt-12 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:pb-24 lg:pt-16">
          <div>
            <span className="store-eyebrow">
              <Sparkles size={13} />
              {t.hero.eyebrow}
            </span>
            <h1
              className={`mt-5 text-[38px] font-semibold leading-[1.2] tracking-tight text-store-ink sm:text-[48px] lg:text-[58px] ${
                rtl ? 'font-display-ar' : lang === 'en' ? 'font-display-latin' : 'font-display-zh'
              }`}
            >
              {t.hero.title}
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-8 text-store-ink/65 sm:text-[17px]">
              {t.hero.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => scrollToId('library')} className="store-btn-primary">
                {t.hero.ctaPrimary}
                <ArrowLeft size={16} className="rtl:rotate-0 ltr:rotate-180" />
              </button>
              <button type="button" onClick={() => scrollToId('how')} className="store-btn-ghost">
                {t.hero.ctaSecondary}
              </button>
            </div>

            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-store-line pt-6">
              <div>
                <dt className="text-[11px] text-store-ink/45">{t.hero.statBooks}</dt>
                <dd className="mt-1 text-[26px] font-semibold text-store-palm">{books.length}</dd>
              </div>
              <div>
                <dt className="text-[11px] text-store-ink/45">{t.hero.statPages}</dt>
                <dd className="mt-1 text-[26px] font-semibold text-store-palm">
                  {totalPages.toLocaleString('en-US')}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-store-ink/45">{t.hero.statFormat}</dt>
                <dd className="mt-1 text-[26px] font-semibold text-store-palm">PDF</dd>
              </div>
            </dl>
          </div>

          <div className="relative">
            <div className="store-hero-stage">
              <div className="store-hero-glow" aria-hidden="true" />
              <div className="relative z-10 flex items-end justify-center gap-3 px-5 pb-8 pt-10 sm:gap-4">
                {heroBooks.map((book, index) => (
                  <div
                    key={book.id}
                    className={`w-[44%] max-w-[188px] shrink-0 sm:w-[32%] ${
                      index === 1 ? 'translate-y-5' : index === 2 ? '-translate-y-1' : ''
                    } ${index === 2 ? 'hidden sm:block' : ''}`}
                    style={{ transform: `rotate(${index === 0 ? -4 : index === 1 ? 2 : 5}deg)` }}
                  >
                    <BookCover book={book} lang={lang} eager />
                  </div>
                ))}
              </div>
              <div className="store-hero-stamp">
                <span className="text-[10px] uppercase tracking-[0.18em] text-store-brass">
                  {t.hero.eyebrow}
                </span>
                <span className="mt-1 block text-[13px] font-semibold text-store-paper">
                  {t.card.language}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="border-b border-store-line bg-store-brass-soft/70">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-3 text-[12px] leading-6 text-[#6d4a12] sm:px-8">
          <ShieldCheck size={15} className="shrink-0" />
          <span>{t.hero.paymentBanner}</span>
        </div>
      </div>

      <section id="library" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-16 sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="store-eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-store-brass" />
              {t.library.eyebrow}
            </span>
            <h2
              className={`mt-3 text-[30px] font-semibold tracking-tight text-store-ink sm:text-[38px] ${
                rtl ? 'font-display-ar' : lang === 'en' ? 'font-display-latin' : 'font-display-zh'
              }`}
            >
              {t.library.title}
            </h2>
          </div>
          <label className="store-search">
            <Search size={16} className="text-store-ink/35" />
            <input
              type="search"
              value={query}
              onChange={(event) => updateQuery(event.target.value)}
              placeholder={t.library.search}
              className="w-full bg-transparent text-[14px] text-store-ink outline-none placeholder:text-store-ink/35"
            />
          </label>
        </div>

        <div id="categories" className="mt-7 flex snap-x gap-2 overflow-x-auto pb-2 scroll-mt-24">
          <button
            type="button"
            onClick={() => updateCategory('all')}
            className={`store-chip ${category === 'all' ? 'is-active' : ''}`}
          >
            {t.library.all}
            <span className="store-chip-count">{books.length}</span>
          </button>
          {categories.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => updateCategory(item.key)}
              className={`store-chip ${category === item.key ? 'is-active' : ''}`}
            >
              {lang === 'ar' ? item.ar : lang === 'en' ? item.en : item.zh}
              <span className="store-chip-count">{countByCategory(item.key)}</span>
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="text-[12px] text-store-ink/45">
            {formatBookCount(filtered.length, lang)}
          </p>
          {query || category !== 'all' ? (
            <button
              type="button"
              onClick={clearFilters}
              className="text-[12px] font-medium text-store-palm underline decoration-store-brass/50 underline-offset-4"
            >
              {t.library.clear}
            </button>
          ) : null}
        </div>

        {filtered.length ? (
          <>
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3 xl:grid-cols-4">
              {visible.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
            {visible.length < filtered.length ? (
              <div className="mt-10 flex flex-col items-center gap-2">
                <p className="text-[11px] text-store-ink/40">
                  {t.library.showing
                    .replace('{shown}', String(visible.length))
                    .replace('{total}', String(filtered.length))}
                </p>
                <button
                  type="button"
                  onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                  className="store-btn-ghost"
                >
                  {t.library.loadMore}
                </button>
              </div>
            ) : null}
          </>
        ) : (
          <div className="store-empty">
            <p className="text-[18px] font-semibold text-store-ink">{t.library.emptyTitle}</p>
            <p className="mt-2 text-[13px] text-store-ink/50">{t.library.emptyBody}</p>
            <button type="button" onClick={clearFilters} className="store-btn-ghost mt-5">
              {t.library.clear}
            </button>
          </div>
        )}
      </section>

      <section className="border-y border-store-line bg-store-cream">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
          <h2
            className={`text-center text-[24px] font-semibold tracking-tight text-store-ink sm:text-[30px] ${
              rtl ? 'font-display-ar' : lang === 'en' ? 'font-display-latin' : 'font-display-zh'
            }`}
          >
            {t.trust.title}
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              { icon: Download, title: t.trust.instantTitle, body: t.trust.instantBody },
              { icon: ShieldCheck, title: t.trust.secureTitle, body: t.trust.secureBody },
              { icon: UserX, title: t.trust.noAccountTitle, body: t.trust.noAccountBody },
            ].map((item) => (
              <div key={item.title} className="store-feature">
                <span className="store-feature-icon">
                  <item.icon size={18} />
                </span>
                <p className="mt-4 text-[15px] font-semibold text-store-ink">{item.title}</p>
                <p className="mt-1.5 text-[13px] leading-7 text-store-ink/55">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-16 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div>
            <span className="store-eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-store-brass" />
              {t.hero.ctaSecondary}
            </span>
            <h2
              className={`mt-3 text-[30px] font-semibold tracking-tight text-store-ink sm:text-[38px] ${
                rtl ? 'font-display-ar' : lang === 'en' ? 'font-display-latin' : 'font-display-zh'
              }`}
            >
              {t.how.title}
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { title: t.how.step1Title, body: t.how.step1Body },
              { title: t.how.step2Title, body: t.how.step2Body },
              { title: t.how.step3Title, body: t.how.step3Body },
            ].map((step, index) => (
              <div key={step.title} className="store-step">
                <span className="store-step-number">{String(index + 1).padStart(2, '0')}</span>
                <p className="mt-4 text-[15px] font-semibold text-store-ink">{step.title}</p>
                <p className="mt-1.5 text-[13px] leading-7 text-store-ink/55">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
        <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="store-panel">
            <span className="store-eyebrow">
              <ScanLine size={13} />
              {t.about.title}
            </span>
            <h2
              className={`mt-3 text-[26px] font-semibold tracking-tight text-store-ink ${
                rtl ? 'font-display-ar' : lang === 'en' ? 'font-display-latin' : 'font-display-zh'
              }`}
            >
              {t.hero.title}
            </h2>
            <p className="mt-4 text-[14px] leading-8 text-store-ink/60">{t.about.body}</p>
            <p className="mt-4 rounded-xl border border-store-brass/30 bg-store-brass-soft/50 px-4 py-3 text-[12px] leading-6 text-[#6d4a12]">
              {t.about.languageNote}
            </p>
            <p className="mt-3 text-[11px] leading-6 text-store-ink/45">{t.about.neutralNote}</p>
          </div>

          <div id="donation" className="store-panel scroll-mt-24">
            <span className="store-eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-store-brass" />
              {t.donation.title}
            </span>
            <p className="mt-3 text-[14px] leading-8 text-store-ink/60">{t.donation.body}</p>
            <div className="mt-5 flex items-center gap-4">
              <button
                type="button"
                onClick={() => setSupportOpen(true)}
                className="relative h-[150px] w-[102px] shrink-0 overflow-hidden rounded-xl border border-store-line bg-white transition-colors hover:border-store-brass"
              >
                <img
                  src={assetUrl(config.donationQr)}
                  alt="Alipay"
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </button>
              <div>
                <p className="text-[13px] font-semibold text-store-ink">
                  {config.donationReady ? (
                    <>
                      {t.donation.accountLabel}: <bdi>{config.donationAccount}</bdi>
                    </>
                  ) : (
                    t.donation.pending
                  )}
                </p>
                <p className="mt-1.5 text-[12px] leading-6 text-store-ink/45">{t.donation.note}</p>
                <button
                  type="button"
                  onClick={() => setSupportOpen(true)}
                  className="mt-2 text-[12px] font-semibold text-store-palm underline decoration-store-brass/50 underline-offset-4"
                >
                  {t.donation.open}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {supportOpen ? <SupportModal onClose={() => setSupportOpen(false)} /> : null}
    </>
  )
}
