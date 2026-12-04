import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatPrice, categoryFor, titleFor } from './catalog'
import { BookCover } from './BookCover'
import { useStoreLang } from './language-context'
import type { StoreBook } from './types'

export function BookCard({ book }: { book: StoreBook }) {
  const { lang, t } = useStoreLang()

  return (
    <Link
      to={`/book/${book.id}`}
      className="group flex flex-col focus-visible:outline-none"
      aria-label={titleFor(book, lang)}
    >
      <BookCover
        book={book}
        lang={lang}
        className="transition-transform duration-500 ease-out group-hover:-translate-y-1.5"
      />
      <div className="mt-3 flex flex-1 flex-col sm:mt-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-store-brass sm:text-[11px]">
              {categoryFor(book, lang)}
            </p>
            <h3 className="mt-1.5 line-clamp-2 text-[14px] font-semibold leading-6 text-store-ink transition-colors group-hover:text-store-palm sm:text-[16px] sm:leading-7">
              {titleFor(book, lang)}
            </h3>
          </div>
          <span className="mt-5 hidden h-7 w-7 shrink-0 items-center justify-center rounded-full border border-store-line text-store-palm/50 transition-colors group-hover:border-store-brass group-hover:text-store-brass sm:flex">
            <ArrowUpRight size={13} className="rtl:-scale-x-100" />
          </span>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-store-line/70 pt-3 text-[11px] text-store-ink/50 sm:text-[12px]">
          <span>
            {book.pageCount} {t.card.pages}
          </span>
          <span className="font-semibold text-store-palm">
            {formatPrice(book.priceSar)} {t.card.currency}
          </span>
        </div>
      </div>
    </Link>
  )
}
