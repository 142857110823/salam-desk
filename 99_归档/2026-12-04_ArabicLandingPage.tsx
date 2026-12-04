import { ArrowLeft, ExternalLink, FileText, ShieldCheck } from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Product } from '../types'
import { db } from '../db/database'

type Lang = 'ar' | 'en' | 'zh'

const copy = {
  ar: {
    back: 'العودة إلى لوحة التحكم',
    ebook: 'كتاب إلكتروني',
    price: 'السعر',
    buy: 'شراء النسخة الإلكترونية',
    paymentPending: 'رابط دفع آمن (قيد الإعداد)',
    sample: 'قراءة مقتطف مجاني',
    demo: 'هذه بيانات تجريبية. لا تمثل متجرًا حقيقيًا ولا تُستخدم للبيع.',
    emptyTitle: 'لا توجد كتب متاحة بعد',
    emptyBody: 'سيتم عرض الكتب هنا بعد اكتمال الترجمة والمراجعة الداخلية.',
    privacy: 'الخصوصية',
    terms: 'الشروط',
    footer: 'هذه الصفحة للعرض فقط ولا تمثل متجرًا حقيقيًا.',
    features: [
      ['تسليم فوري', 'يصلك رابط التحميل بعد إتمام الدفع.'],
      ['دفع آمن', 'تتم عملية الدفع عبر منصة موثوقة.'],
      ['دعم مباشر', 'إذا واجهت أي مشكلة، تواصل معي.'],
    ],
    currency: 'ريال',
  },
  en: {
    back: 'Back to dashboard',
    ebook: 'Ebook',
    price: 'Price',
    buy: 'Buy the ebook',
    paymentPending: 'Secure payment link (coming soon)',
    sample: 'Read a free sample',
    demo: 'Demo data. This is not a real store and must not be used for sales.',
    emptyTitle: 'No books available yet',
    emptyBody: 'Books will appear here after translation and internal checks are complete.',
    privacy: 'Privacy',
    terms: 'Terms',
    footer: 'This page is a preview only and is not a real store.',
    features: [
      ['Instant delivery', 'You receive the download link after payment.'],
      ['Secure payment', 'Payment is handled by a trusted platform.'],
      ['Direct support', 'Contact me if you run into any issue.'],
    ],
    currency: 'SAR',
  },
  zh: {
    back: '返回工作台',
    ebook: '电子书',
    price: '价格',
    buy: '购买电子书',
    paymentPending: '安全支付链接（待配置）',
    sample: '免费试读',
    demo: '演示数据，不是真实店铺，不可用于销售。',
    emptyTitle: '暂无可售书籍',
    emptyBody: '翻译和内部检查完成后，书籍会显示在这里。',
    privacy: '隐私政策',
    terms: '服务条款',
    footer: '本页仅用于预览，不是真实店铺。',
    features: [
      ['即时交付', '付款完成后收到下载链接。'],
      ['安全支付', '付款由可信平台处理。'],
      ['直接支持', '遇到问题可以直接联系我。'],
    ],
    currency: '里亚尔',
  },
} as const

function productTitle(product: Product, lang: Lang): string {
  if (lang === 'ar') return product.titleAr || product.titleZh
  if (lang === 'en') return product.titleEn || product.titleZh
  return product.titleZh
}

function productDesc(product: Product, lang: Lang): string {
  if (lang === 'ar') return product.descAr || product.descZh
  if (lang === 'en') return product.descEn || product.descZh
  return product.descZh
}

export function ArabicLandingPage() {
  const products = useLiveQuery(() => db.products.toArray(), [], [])
  const [lang, setLang] = useState<Lang>('ar')
  const t = copy[lang]
  const readyProducts = products.filter((product) => product.status === 'ready')
  const hasDemo = readyProducts.some((product) => product.demo)
  const rtl = lang === 'ar'

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      lang={lang}
      className={`min-h-dvh bg-[#f6f2ea] text-ink ${
        rtl ? 'font-arabic' : 'font-sans'
      }`}
    >
      <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-12">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[12px] font-medium text-ink/50 transition-colors hover:text-ink"
          >
            <ArrowLeft size={14} className={rtl ? 'rotate-180' : ''} />
            {t.back}
          </Link>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl border border-[#d9cfbf] bg-white p-0.5">
              {(['ar', 'en', 'zh'] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setLang(item)}
                  className={`h-8 rounded-[10px] px-2.5 text-[12px] font-medium transition-colors ${
                    lang === item
                      ? 'bg-[#e3efeb] text-[#0e5148]'
                      : 'text-ink/45 hover:text-ink'
                  }`}
                >
                  {item === 'ar' ? 'العربية' : item === 'en' ? 'EN' : '中文'}
                </button>
              ))}
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#0e5a50] text-white">
              <span className="font-arabic text-[19px] leading-none">س</span>
            </span>
          </div>
        </header>

        <main className="mt-10 sm:mt-14">
          {hasDemo ? (
            <div className="mb-5 rounded-xl border border-[#ecd6a8] bg-[#fdf7e9] px-4 py-3 text-[12px] leading-6 text-[#7a4d0c]">
              {t.demo}
            </div>
          ) : null}

          <p className="text-[12px] font-medium tracking-wide text-[#0e5148]">
            {t.ebook}
          </p>
          <h1 className="mt-3 text-[34px] font-semibold leading-[1.35] tracking-tight text-ink sm:text-[46px]">
            {readyProducts[0]
              ? productTitle(readyProducts[0], lang)
              : t.emptyTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-[16px] leading-[1.9] text-ink/60 sm:text-[18px]">
            {readyProducts[0]
              ? productDesc(readyProducts[0], lang)
              : t.emptyBody}
          </p>

          {readyProducts.length > 1 ? (
            <section className="mt-10">
              <h2 className="text-[16px] font-semibold text-ink">
                {lang === 'ar'
                  ? 'كتب أخرى'
                  : lang === 'en'
                    ? 'More books'
                    : '更多书籍'}
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {readyProducts.slice(1).map((product) => (
                  <article
                    key={product.id}
                    className="rounded-2xl border border-[#e3dbcd] bg-[#fffdf8] p-4"
                  >
                    <h3 className="text-[15px] font-semibold text-ink">
                      {productTitle(product, lang)}
                    </h3>
                    <p className="mt-1.5 line-clamp-3 text-[13px] leading-6 text-ink/55">
                      {productDesc(product, lang)}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="text-[14px] font-semibold text-ink">
                        {product.priceSar} {t.currency}
                      </span>
                      {product.checkoutUrl ? (
                        <a
                          href={product.checkoutUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0e5a50] px-3 text-[12px] font-medium text-white"
                        >
                          {t.buy}
                          <ExternalLink size={13} />
                        </a>
                      ) : (
                        <span className="text-[11px] text-ink/35">
                          {t.paymentPending}
                        </span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {readyProducts[0] ? (
            <div className="mt-8 flex flex-wrap items-end gap-4">
              <div>
                <p className="text-[11px] text-ink/40">{t.price}</p>
                <p className="mt-1 text-[28px] font-semibold text-ink">
                  {readyProducts[0].priceSar} {t.currency}
                </p>
              </div>
              {readyProducts[0].checkoutUrl ? (
                <a
                  href={readyProducts[0].checkoutUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#0e5a50] px-5 text-sm font-medium text-white transition-colors hover:bg-[#0b4b43]"
                >
                  {t.buy}
                  <ExternalLink size={15} />
                </a>
              ) : (
                <span className="inline-flex h-11 cursor-not-allowed items-center gap-2 rounded-xl bg-[#c9c1b3] px-5 text-sm font-medium text-white/80">
                  {t.paymentPending}
                </span>
              )}
              {readyProducts[0].sampleUrl ? (
                <a
                  href={readyProducts[0].sampleUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#d9cfbf] bg-white px-5 text-sm font-medium text-ink transition-colors hover:bg-[#f6f1e8]"
                >
                  <FileText size={15} />
                  {t.sample}
                </a>
              ) : null}
            </div>
          ) : null}

          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {t.features.map(([title, body]) => (
              <div
                key={title}
                className="rounded-2xl border border-[#e3dbcd] bg-[#fffdf8] px-4 py-4"
              >
                <p className="text-[15px] font-semibold text-ink">{title}</p>
                <p className="mt-1 text-[13px] leading-6 text-ink/55">{body}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex items-center gap-2 rounded-xl border border-[#c8ded1] bg-[#f1f8f4] px-4 py-3 text-[12px] leading-5 text-[#23543e]">
            <ShieldCheck size={15} />
            {lang === 'ar'
              ? 'لا توجد بوابة دفع حقيقية بعد؛ سيتم تحديث الرابط عند تحديد قناة الدفع.'
              : lang === 'en'
                ? 'No real payment gateway is connected yet; the link will be updated once the payment channel is decided.'
                : '尚未接入真实支付；支付通道确定后会更新链接。'}
          </div>
        </main>

        <footer className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-[#e3dbcd] pt-4 text-[11px] text-ink/35">
          <span>{t.footer}</span>
          <div className="flex items-center gap-3">
            <Link to="/privacy" className="hover:text-ink">
              {t.privacy}
            </Link>
            <Link to="/terms" className="hover:text-ink">
              {t.terms}
            </Link>
          </div>
        </footer>
      </div>
    </div>
  )
}
