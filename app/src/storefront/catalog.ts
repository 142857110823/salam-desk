import catalogData from '../data/catalog.json'
import storeConfigData from '../data/store-config.json'
import type { CatalogFile, StoreBook, StoreCategory, StoreConfig, StoreLang } from './types'

const catalog = catalogData as CatalogFile
const storeConfig = storeConfigData as StoreConfig

export const allBooks: StoreBook[] = catalog.items
const CATEGORY_ORDER = [
  'classics',
  'formulary',
  'herbs',
  'acupuncture',
  'luban',
  'qimen',
  'life',
  'taoist',
]
export const books: StoreBook[] = catalog.items
  .filter((book) => book.status === 'published')
  .sort((a, b) => {
    const ai = CATEGORY_ORDER.indexOf(a.category.key)
    const bi = CATEGORY_ORDER.indexOf(b.category.key)
    const order = (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi)
    return order || a.title.zh.localeCompare(b.title.zh, 'zh')
  })
export const config: StoreConfig = storeConfig

export const bookById = new Map(books.map((book) => [book.id, book]))
export const bookByIdAll = new Map(allBooks.map((book) => [book.id, book]))

const categoryMap = new Map<string, StoreCategory>()
for (const book of books) {
  if (!categoryMap.has(book.category.key)) {
    categoryMap.set(book.category.key, book.category)
  }
}

export const categories: StoreCategory[] = [...categoryMap.values()]

export function countByCategory(key: string): number {
  return books.filter((book) => book.category.key === key).length
}

export function titleFor(book: StoreBook, lang: StoreLang): string {
  if (lang === 'ar') {
    return book.title.ar || book.title.en || `مخطوطة صينية — ${book.title.zh}`
  }
  if (lang === 'en') {
    return book.title.en || book.title.ar || `Chinese manuscript — ${book.title.zh}`
  }
  return book.title.zh
}

export function subtitleFor(book: StoreBook, lang: StoreLang): string {
  if (lang === 'zh') return book.title.en || ''
  return book.title.zh
}

export function coverTitleFor(book: StoreBook, lang: StoreLang): string {
  if (lang === 'ar' && !book.title.ar) return 'مخطوطة صينية'
  if (lang === 'en' && !book.title.en && !book.title.ar) return 'Chinese manuscript'
  return titleFor(book, lang)
}

export function descFor(book: StoreBook, lang: StoreLang): string {
  if (lang === 'ar') return book.desc.ar || book.desc.en
  return book.desc.en || book.desc.ar
}

export function categoryFor(book: StoreBook, lang: StoreLang): string {
  if (lang === 'ar') return book.category.ar
  if (lang === 'en') return book.category.en
  return book.category.zh
}

export function membersOf(book: StoreBook): StoreBook[] {
  return book.memberIds
    .map((id) => bookByIdAll.get(id))
    .filter((member): member is StoreBook => Boolean(member))
}

export function relatedBooks(book: StoreBook, limit = 3): StoreBook[] {
  return books
    .filter((item) => item.id !== book.id && item.category.key === book.category.key)
    .slice(0, limit)
}

export function assetUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path}`
}

export function formatPrice(value: number): string {
  return value.toFixed(2)
}

export function formatBookCount(count: number, lang: StoreLang): string {
  if (lang === 'zh') return `${count} 本`
  if (lang === 'en') return `${count} ${count === 1 ? 'book' : 'books'}`
  if (count === 0) return 'لا كتب'
  if (count === 1) return 'كتاب واحد'
  if (count === 2) return 'كتابان'
  if (count <= 10) return `${count} كتب`
  return `${count} كتابًا`
}

export function totalPageCount(): number {
  return allBooks
    .filter((book) => book.kind === 'book')
    .reduce((sum, book) => sum + book.pageCount, 0)
}
