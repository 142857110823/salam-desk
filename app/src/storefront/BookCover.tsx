import clsx from 'clsx'
import { assetUrl, categoryFor, coverTitleFor, subtitleFor } from './catalog'
import type { StoreBook, StoreLang } from './types'

interface BookCoverProps {
  book: StoreBook
  lang: StoreLang
  className?: string
  eager?: boolean
}

export function BookCover({ book, lang, className, eager = false }: BookCoverProps) {
  const title = coverTitleFor(book, lang)
  const subtitle = subtitleFor(book, lang)
  const plain = book.pageCount <= 2

  return (
    <div className={clsx('book-cover', plain && 'book-cover--plain', className)}>
      {plain ? null : (
        <img
          src={assetUrl(book.cover)}
          alt=""
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="book-cover-scan"
        />
      )}
      <div className="book-cover-veil" aria-hidden="true" />
      <div className="book-cover-frame">
        <div className="flex items-center justify-between gap-2">
          <span className="book-cover-kicker">{categoryFor(book, lang)}</span>
          {book.kind === 'bundle' ? <span className="book-cover-badge">{book.memberIds.length}</span> : null}
        </div>
        <div className="min-w-0">
          <p className={`book-cover-title book-cover-title--${lang}`}>{title}</p>
          {subtitle ? <p className="book-cover-subtitle">{subtitle}</p> : null}
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="book-cover-mark">Salam Desk</span>
          <span className="book-cover-pages">{book.pageCount}</span>
        </div>
      </div>
    </div>
  )
}
