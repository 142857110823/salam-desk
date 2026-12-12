export type StoreLang = 'ar' | 'en' | 'zh'

export interface LocalizedTitle {
  zh: string
  ar: string
  en: string
}

export interface StoreCategory {
  key: string
  zh: string
  ar: string
  en: string
}

export interface StoreBook {
  id: string
  kind: 'book' | 'bundle'
  status: 'published' | 'bundle-member'
  title: LocalizedTitle
  desc: { ar: string; en: string }
  category: StoreCategory
  pageCount: number
  previewPages: number[]
  cover: string
  previews: string[]
  priceSar: number
  currency: string
  language: string
  format: string
  memberIds: string[]
  bundleId: string | null
  checkoutUrl: string
}

export interface CatalogFile {
  generatedAt: string
  currency: string
  defaultPriceSar: number
  total: number
  items: StoreBook[]
}

export interface StoreConfig {
  donationQr: string
  donationReady: boolean
  donationAccount: string
  contactEmail: string
  whatsappE164: string
}
