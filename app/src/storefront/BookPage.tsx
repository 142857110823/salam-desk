import { ArrowLeft, BookOpen, Download, FileText, Info, Languages } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BookCard } from './BookCard'
import { BookCover } from './BookCover'
import downloadLinks from '../data/download-links.json'
import { CheckoutModal } from './CheckoutModal'
import {
  assetUrl,
  bookById,
  categoryFor,
  descFor,
  formatPrice,
  membersOf,
  relatedBooks,
  subtitleFor,
  titleFor,
} from './catalog'
import { useStoreLang } from './language-context'
import { PreviewLightbox } from './PreviewLightbox'
import { StoreNotFound } from './StoreNotFound'

const links = downloadLinks as Record<string, string>

export function BookPage() {
  const { id } = useParams<{ id: string }>()
  const { lang, rtl, t } = useStoreLang()
  const [previewIndex, setPreviewIndex] = useState<number | null>(null)
  const [checkoutId, setCheckoutId] = useState<string | null>(null)

  const book = id ? bookById.get(id) : undefined

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [id])

  const closePreview = useCallback(() => setPreviewIndex(null), [])
  const changePreview = useCallback((index: number) => setPreviewIndex(index), [])
  const closeCheckout = useCallback(() => setCheckoutId(null), [])

  if (!book) return <StoreNotFound />

  const members = membersOf(book)
  const related = relatedBooks(book)
  const deliverable =
    book.kind === 'bundle'
      ? members.length > 0 && members.every((member) => Boolean(links[member.id]))
      : Boolean(links[book.id])
  const title = titleFor(book, lang)
  const subtitle = subtitleFor(book, lang)
  const description = descFor(book, lang)
  const previewNote = book.previews.length >= 3 ? t.detail.previewNote : t.detail.previewShort
  const headingClass = rtl
    ? 'font-display-ar'
    : lang === 'en'
      ? 'font-display-latin'
      : 'font-display-zh'

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-[12px] font-medium text-store-ink/50 transition-colors hover:text-store-palm"
      >
        <ArrowLeft size={14} className="rtl:rotate-180" />
        {t.detail.back}
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <BookCover book={book} lang={lang} eager className="mx-auto max-w-[320px] lg:max-w-none" />

          <div className="store-buy-card mt-6">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-store-ink/40">
                  {t.detail.price}
                </p>
                <p className="mt-1 text-[32px] font-semibold leading-none text-store-palm">
                  {formatPrice(book.priceSar)}
                  <span className="ms-1 text-[13px] font-medium text-store-ink/45">
                    {t.card.currency}
                  </span>
                </p>
              </div>
              <span className="rounded-full bg-store-palm/5 px-3 py-1 text-[11px] font-medium text-store-palm">
                {t.card.language}
              </span>
            </div>

            {book.checkoutUrl ? (
              <a
                href={book.checkoutUrl}
                target="_blank"
                rel="noreferrer"
                className="store-btn-primary mt-5 w-full justify-center"
              >
                {t.detail.buy}
                <Download size={16} />
              </a>
            ) : deliverable ? (
              <button
                type="button"
                onClick={() => setCheckoutId(book.id)}
                className="store-btn-primary mt-5 w-full justify-center"
              >
                {t.detail.buy}
                <Download size={16} />
              </button>
            ) : (
              <button
                type="button"
                disabled
                className="store-btn-primary mt-5 w-full justify-center disabled:bg-[#d6cbb6] disabled:text-[#3f4a43]"
              >
                {t.detail.deliveryPending}
              </button>
            )}
            {book.checkoutUrl ? null : (
              <p className="mt-3 text-[11px] leading-6 text-store-ink/45">
                {deliverable ? t.detail.buyNote : t.detail.deliveryPendingNote}
              </p>
            )}
          </div>

          <p className="mt-4 flex items-start gap-2 rounded-xl border border-store-brass/30 bg-store-brass-soft/50 px-4 py-3 text-[11px] leading-6 text-[#6d4a12]">
            <Info size={14} className="mt-1 shrink-0" />
            {t.detail.languageNote}
          </p>
        </div>

        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-store-brass">
            {categoryFor(book, lang)}
          </p>
          <h1
            className={`mt-3 text-[32px] font-semibold leading-[1.3] tracking-tight text-store-ink sm:text-[42px] ${headingClass}`}
          >
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-3 text-[15px] leading-7 text-store-ink/40">{subtitle}</p>
          ) : null}

          <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.14em] text-store-ink/40">
            {t.detail.aboutBook}
          </p>
          <p className="mt-2 max-w-2xl text-[15px] leading-8 text-store-ink/65">{description}</p>

          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-store-line py-6 sm:grid-cols-4">
            {[
              { label: t.detail.pages, value: book.pageCount.toLocaleString('en-US') },
              { label: t.detail.format, value: book.format },
              { label: t.detail.language, value: t.card.language },
              { label: t.detail.category, value: categoryFor(book, lang) },
            ].map((item) => (
              <div key={item.label}>
                <dt className="text-[11px] text-store-ink/40">{item.label}</dt>
                <dd className="mt-1 text-[14px] font-medium text-store-ink">{item.value}</dd>
              </div>
            ))}
          </dl>

          {members.length ? (
            <div className="mt-8">
              <h2 className="flex items-center gap-2 text-[15px] font-semibold text-store-ink">
                <BookOpen size={16} className="text-store-brass" />
                {t.detail.bundleContents}
              </h2>
              <ul className="mt-3 divide-y divide-store-line/70 rounded-xl border border-store-line bg-store-cream">
                {members.map((member) => (
                  <li key={member.id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <span className="text-[13px] text-store-ink/75">{titleFor(member, lang)}</span>
                    <span className="text-[11px] text-store-ink/40">
                      {member.pageCount.toLocaleString('en-US')} {t.card.pages}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <section className="mt-10">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="flex items-center gap-2 text-[17px] font-semibold text-store-ink">
                <FileText size={17} className="text-store-brass" />
                {t.detail.previewTitle}
              </h2>
              <p className="text-[11px] text-store-ink/40">{previewNote}</p>
            </div>

            <div
              className={`mt-4 grid gap-3 ${
                book.previews.length === 1
                  ? 'max-w-[220px] grid-cols-1'
                  : book.previews.length === 2
                    ? 'max-w-[440px] grid-cols-2'
                    : 'grid-cols-3'
              }`}
            >
              {book.previews.map((src, index) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setPreviewIndex(index)}
                  className="group relative overflow-hidden rounded-lg border border-store-line bg-store-cream text-start transition-colors hover:border-store-brass"
                  aria-label={t.detail.openPreview}
                >
                  <img
                    src={assetUrl(src)}
                    alt={`${title} — ${t.detail.pageLabel.replace('{page}', String(book.previewPages[index] ?? ''))}`}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[3/4] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0a211c]/80 to-transparent px-2.5 pb-2 pt-6 text-[10px] font-medium text-[#f7f2e7]">
                    {t.detail.pageLabel.replace('{page}', String(book.previewPages[index] ?? ''))}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <div className="mt-8 flex items-start gap-3 rounded-xl border border-store-line bg-store-cream px-4 py-4 text-[12px] leading-7 text-store-ink/55">
            <Languages size={16} className="mt-1 shrink-0 text-store-brass" />
            <p>{t.about.languageNote}</p>
          </div>
        </div>
      </div>

      {related.length ? (
        <section className="mt-20 border-t border-store-line pt-10">
          <h2
            className={`text-[24px] font-semibold tracking-tight text-store-ink sm:text-[30px] ${headingClass}`}
          >
            {t.detail.related}
          </h2>
          <div className="mt-7 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <BookCard key={item.id} book={item} />
            ))}
          </div>
        </section>
      ) : null}

      {previewIndex !== null ? (
        <PreviewLightbox
          images={book.previews}
          pageNumbers={book.previewPages}
          index={previewIndex}
          title={title}
          onIndex={changePreview}
          onClose={closePreview}
        />
      ) : null}

      {checkoutId === book.id ? (
        <CheckoutModal key={book.id} book={book} members={members} onClose={closeCheckout} />
      ) : null}
    </div>
  )
}
