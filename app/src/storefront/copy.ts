import type { StoreLang } from './types'

export interface StoreCopy {
  brand: string
  brandLatin: string
  navLibrary: string
  navCategories: string
  navAbout: string
  navDonation: string
  languageLabel: string
  hero: {
    eyebrow: string
    title: string
    subtitle: string
    ctaPrimary: string
    ctaSecondary: string
    statBooks: string
    statPages: string
    statFormat: string
    paymentBanner: string
  }
  library: {
    eyebrow: string
    title: string
    search: string
    all: string
    emptyTitle: string
    emptyBody: string
    clear: string
  }
  card: {
    preview: string
    pages: string
    currency: string
    language: string
    bundle: string
  }
  detail: {
    back: string
    aboutBook: string
    details: string
    pages: string
    format: string
    language: string
    category: string
    price: string
    buy: string
    paymentPending: string
    paymentPendingNote: string
    previewTitle: string
    previewNote: string
    languageNote: string
    bundleContents: string
    related: string
    pageLabel: string
    openPreview: string
  }
  trust: {
    title: string
    instantTitle: string
    instantBody: string
    secureTitle: string
    secureBody: string
    noAccountTitle: string
    noAccountBody: string
  }
  how: {
    title: string
    step1Title: string
    step1Body: string
    step2Title: string
    step2Body: string
    step3Title: string
    step3Body: string
  }
  about: {
    title: string
    body: string
    languageNote: string
  }
  donation: {
    title: string
    body: string
    pending: string
    note: string
  }
  footer: {
    tagline: string
    privacy: string
    terms: string
    aiNote: string
    paymentNote: string
    rights: string
    navigate: string
  }
  lightbox: {
    close: string
    prev: string
    next: string
  }
  legal: {
    back: string
    privacyTitle: string
    termsTitle: string
    updated: string
    privacy: string[]
    terms: string[]
    contactPending: string
  }
  notFound: {
    title: string
    body: string
    cta: string
  }
}

const ar: StoreCopy = {
  brand: 'سلام ديسك',
  brandLatin: 'Salam Desk',
  navLibrary: 'المكتبة',
  navCategories: 'التصنيفات',
  navAbout: 'عن المكتبة',
  navDonation: 'الدعم',
  languageLabel: 'اللغة',
  hero: {
    eyebrow: 'مكتبة رقمية · نسخ مصوّرة',
    title: 'كلاسيكيات صينية، بين يديك.',
    subtitle:
      'مجموعة مختارة من كلاسيكيات الطب الصيني التقليدي، مصوّرة من نسخ أصلية وتُسلَّم كملف PDF بعد إتمام الدفع.',
    ctaPrimary: 'تصفّح المكتبة',
    ctaSecondary: 'كيف يعمل المتجر؟',
    statBooks: 'كتابًا',
    statPages: 'صفحة',
    statFormat: 'صيغة PDF',
    paymentBanner: 'بوابة الدفع قيد التجهيز — يمكنك تصفح الكتب ومعاينة الصفحات الآن.',
  },
  library: {
    eyebrow: 'المكتبة',
    title: 'اختر كتابك',
    search: 'ابحث بالعنوان أو التصنيف...',
    all: 'الكل',
    emptyTitle: 'لا توجد نتائج',
    emptyBody: 'جرّب كلمة بحث أخرى أو اختر تصنيفًا مختلفًا.',
    clear: 'مسح البحث',
  },
  card: {
    preview: 'معاينة',
    pages: 'صفحة',
    currency: 'ر.س',
    language: 'الصينية',
    bundle: 'مجموعة',
  },
  detail: {
    back: 'العودة إلى المكتبة',
    aboutBook: 'عن الكتاب',
    details: 'تفاصيل النسخة',
    pages: 'عدد الصفحات',
    format: 'الصيغة',
    language: 'لغة المحتوى',
    category: 'التصنيف',
    price: 'السعر',
    buy: 'شراء وتحميل فوري',
    paymentPending: 'الدفع قيد التجهيز',
    paymentPendingNote: 'لم تُفعّل بوابة الدفع بعد. سيظهر زر الشراء فور ربط قناة الدفع.',
    previewTitle: 'معاينة من داخل الكتاب',
    previewNote: 'ثلاث صفحات من منتصف الكتاب، كما هي في النسخة الأصلية.',
    languageNote: 'هذه نسخة صينية أصلية ممسوحة ضوئيًا، وليست ترجمة عربية.',
    bundleContents: 'محتويات المجموعة',
    related: 'كتب أخرى من نفس التصنيف',
    pageLabel: 'صفحة {page}',
    openPreview: 'تكبير الصفحة',
  },
  trust: {
    title: 'لماذا هذه المكتبة؟',
    instantTitle: 'تسليم فوري',
    instantBody: 'يصلك رابط تحميل PDF فور تأكيد الدفع.',
    secureTitle: 'دفع آمن',
    secureBody: 'تُعالج المدفوعات عبر منصة دفع موثوقة، ولا نحتفظ ببيانات البطاقة.',
    noAccountTitle: 'بدون حساب',
    noAccountBody: 'لا حاجة لإنشاء حساب أو تسجيل دخول لشراء كتاب.',
  },
  how: {
    title: 'كيف تحصل على الكتاب؟',
    step1Title: 'اختر الكتاب',
    step1Body: 'تصفّح المكتبة وافتح معاينة الصفحات الثلاث.',
    step2Title: 'أكمل الدفع',
    step2Body: 'ستُفتح بوابة دفع آمنة بعد تفعيلها.',
    step3Title: 'حمّل ملف PDF',
    step3Body: 'يصلك رابط التحميل فور تأكيد الدفع.',
  },
  about: {
    title: 'عن المكتبة',
    body: 'مكتبة رقمية صغيرة تجمع نسخًا مصوّرة من كلاسيكيات الطب الصيني التقليدي. كل كتاب يُسلَّم كملف PDF كما هو في نسخته الأصلية.',
    languageNote: 'محتوى الكتب باللغة الصينية؛ هذه نسخ أصلية وليست ترجمات.',
  },
  donation: {
    title: 'ادعم المكتبة',
    body: 'إن أحببت المحتوى، يمكنك دعم استمرار المكتبة بمساهمة رمزية.',
    pending: 'رمز QR قيد التجهيز',
    note: 'سيُستبدل هذا الرمز برمز الاستلام الفعلي عند توفره.',
  },
  footer: {
    tagline: 'مكتبة رقمية للكلاسيكيات الصينية.',
    privacy: 'الخصوصية',
    terms: 'الشروط',
    aiNote: 'صيغت النصوص العربية بمساعدة الذكاء الاصطناعي.',
    paymentNote: 'بوابة الدفع قيد التجهيز.',
    rights: '© 2026 سلام ديسك. جميع الحقوق محفوظة.',
    navigate: 'تنقّل',
  },
  lightbox: {
    close: 'إغلاق',
    prev: 'السابق',
    next: 'التالي',
  },
  legal: {
    back: 'العودة إلى المتجر',
    privacyTitle: 'سياسة الخصوصية',
    termsTitle: 'شروط الخدمة',
    updated: 'آخر تحديث: ديسمبر 2026',
    privacy: [
      'لا يتطلب المتجر إنشاء حساب، ولا يجمع أسماء الزوار أو بريدهم أو أرقامهم.',
      'لا نستخدم أدوات تحليل أو تتبع إعلانات من طرف ثالث.',
      'تتم معالجة الدفع عبر مزود دفع خارجي، ولا نحتفظ بأرقام البطاقات أو بيانات الدفع.',
      'تُسجَّل بيانات الطلب لدى مزود الدفع وفق سياسته، ويمكن الرجوع إليها من إيصال الشراء.',
      'لطلب حذف بيانات مرتبطة بعملية شراء، يُرجى التواصل عبر قناة التواصل المعلنة.',
    ],
    terms: [
      'المنتجات المعروضة كتب رقمية بصيغة PDF، وليست نسخًا ورقية.',
      'يبدأ التسليم فور تأكيد الدفع، ويُتاح رابط التحميل للطلب نفسه.',
      'محتوى الكتب باللغة الصينية كما ورد في النسخ الأصلية، وليس ترجمة عربية.',
      'لا يجوز إعادة بيع الملفات أو نسخها أو توزيعها دون إذن.',
      'تُعالج طلبات الاسترداد وفق سياسة مزود الدفع، وبما لا يخالف الأنظمة المعمول بها.',
      'لم تُفعّل بوابة الدفع بعد، ولا تشكل الصفحات الحالية عرضًا ملزمًا للبيع.',
    ],
    contactPending: 'قناة التواصل قيد التجهيز.',
  },
  notFound: {
    title: 'الصفحة غير موجودة',
    body: 'الرابط غير صحيح أو تم نقل الصفحة.',
    cta: 'العودة إلى المكتبة',
  },
}

const en: StoreCopy = {
  brand: 'Salam Desk',
  brandLatin: 'Salam Desk',
  navLibrary: 'Library',
  navCategories: 'Categories',
  navAbout: 'About',
  navDonation: 'Support',
  languageLabel: 'Language',
  hero: {
    eyebrow: 'Digital library · Original scans',
    title: 'Chinese classics, in your hands.',
    subtitle:
      'A curated collection of traditional Chinese medicine classics, scanned from original editions and delivered as PDF after payment.',
    ctaPrimary: 'Browse the library',
    ctaSecondary: 'How it works',
    statBooks: 'books',
    statPages: 'pages',
    statFormat: 'PDF format',
    paymentBanner: 'Checkout is being set up — you can browse and preview every book now.',
  },
  library: {
    eyebrow: 'Library',
    title: 'Choose your book',
    search: 'Search by title or category...',
    all: 'All',
    emptyTitle: 'No results',
    emptyBody: 'Try a different keyword or category.',
    clear: 'Clear search',
  },
  card: {
    preview: 'Preview',
    pages: 'pages',
    currency: 'SAR',
    language: 'Chinese',
    bundle: 'Set',
  },
  detail: {
    back: 'Back to the library',
    aboutBook: 'About this book',
    details: 'Edition details',
    pages: 'Page count',
    format: 'Format',
    language: 'Content language',
    category: 'Category',
    price: 'Price',
    buy: 'Buy and download',
    paymentPending: 'Checkout coming soon',
    paymentPendingNote: 'Checkout is not connected yet. The buy button will appear once a payment channel is live.',
    previewTitle: 'Inside the book',
    previewNote: 'Three pages from the middle of the book, exactly as scanned.',
    languageNote: 'This is an original Chinese scan, not an Arabic translation.',
    bundleContents: 'Included in this set',
    related: 'More in this category',
    pageLabel: 'Page {page}',
    openPreview: 'Enlarge page',
  },
  trust: {
    title: 'Why this library?',
    instantTitle: 'Instant delivery',
    instantBody: 'A PDF download link is issued as soon as payment is confirmed.',
    secureTitle: 'Secure payment',
    secureBody: 'Payments are handled by a trusted provider. We never store card details.',
    noAccountTitle: 'No account',
    noAccountBody: 'No sign-up or login is required to buy a book.',
  },
  how: {
    title: 'How to get a book',
    step1Title: 'Choose a book',
    step1Body: 'Browse the library and open the three-page preview.',
    step2Title: 'Complete payment',
    step2Body: 'A secure checkout opens once it is connected.',
    step3Title: 'Download the PDF',
    step3Body: 'Your download link is issued after payment is confirmed.',
  },
  about: {
    title: 'About the library',
    body: 'A small digital library of scanned Chinese medical classics. Every book is delivered as a PDF exactly as it appears in its original edition.',
    languageNote: 'The books are in Chinese. These are original scans, not Arabic translations.',
  },
  donation: {
    title: 'Support the library',
    body: 'If you enjoy the collection, you can support it with a small contribution.',
    pending: 'QR code coming soon',
    note: 'This placeholder will be replaced with the real receiving code.',
  },
  footer: {
    tagline: 'A digital library of Chinese classics.',
    privacy: 'Privacy',
    terms: 'Terms',
    aiNote: 'Arabic copy was drafted with AI assistance.',
    paymentNote: 'Checkout is being set up.',
    rights: '© 2026 Salam Desk. All rights reserved.',
    navigate: 'Navigate',
  },
  lightbox: {
    close: 'Close',
    prev: 'Previous',
    next: 'Next',
  },
  legal: {
    back: 'Back to the store',
    privacyTitle: 'Privacy policy',
    termsTitle: 'Terms of service',
    updated: 'Last updated: December 2026',
    privacy: [
      'The store does not require an account and does not collect visitor names, emails, or phone numbers.',
      'No third-party analytics or advertising trackers are used.',
      'Payment is processed by an external payment provider. We do not store card numbers or payment credentials.',
      'Order data is held by the payment provider under its policy and can be found in the purchase receipt.',
      'To request deletion of data tied to a purchase, contact us through the published contact channel.',
    ],
    terms: [
      'All products are digital PDF books, not printed copies.',
      'Delivery starts after payment is confirmed, and the download link is issued for that order.',
      'Book content is in Chinese as captured in the original editions; it is not an Arabic translation.',
      'Files may not be resold, copied, or redistributed without permission.',
      'Refund requests are handled under the payment provider policy and applicable law.',
      'Checkout is not connected yet, and the current pages are not a binding offer for sale.',
    ],
    contactPending: 'The contact channel is being set up.',
  },
  notFound: {
    title: 'Page not found',
    body: 'The link is incorrect or the page has moved.',
    cta: 'Back to the library',
  },
}

const zh: StoreCopy = {
  brand: 'Salam Desk',
  brandLatin: 'Salam Desk',
  navLibrary: '书架',
  navCategories: '分类',
  navAbout: '关于',
  navDonation: '支持',
  languageLabel: '语言',
  hero: {
    eyebrow: '数字书架 · 原版扫描',
    title: '中国古籍，触手可及。',
    subtitle: '精选中医经典原版扫描本，付款后以 PDF 形式即时交付。',
    ctaPrimary: '浏览书架',
    ctaSecondary: '如何购买',
    statBooks: '本书',
    statPages: '页',
    statFormat: 'PDF 格式',
    paymentBanner: '支付通道正在配置中 — 现在可以浏览并预览每本书。',
  },
  library: {
    eyebrow: '书架',
    title: '选择一本书',
    search: '按书名或分类搜索...',
    all: '全部',
    emptyTitle: '没有结果',
    emptyBody: '换一个关键词或分类试试。',
    clear: '清除搜索',
  },
  card: {
    preview: '预览',
    pages: '页',
    currency: 'SAR',
    language: '中文',
    bundle: '套装',
  },
  detail: {
    back: '返回书架',
    aboutBook: '关于本书',
    details: '版本信息',
    pages: '页数',
    format: '格式',
    language: '内容语言',
    category: '分类',
    price: '价格',
    buy: '购买并下载',
    paymentPending: '支付通道配置中',
    paymentPendingNote: '支付尚未接通；接通后购买按钮会自动出现。',
    previewTitle: '书内预览',
    previewNote: '取自书本中部的三页，与原扫描件一致。',
    languageNote: '本书为中文原版扫描件，不是阿拉伯语译本。',
    bundleContents: '套装包含',
    related: '同类书籍',
    pageLabel: '第 {page} 页',
    openPreview: '放大查看',
  },
  trust: {
    title: '为什么选择这里？',
    instantTitle: '即时交付',
    instantBody: '付款确认后立即发出 PDF 下载链接。',
    secureTitle: '安全支付',
    secureBody: '付款由可信平台处理，我们不保存银行卡信息。',
    noAccountTitle: '无需账号',
    noAccountBody: '买书不需要注册或登录。',
  },
  how: {
    title: '如何拿到书',
    step1Title: '选书',
    step1Body: '浏览书架，打开中间三页预览。',
    step2Title: '付款',
    step2Body: '支付通道接通后会打开安全结账页。',
    step3Title: '下载 PDF',
    step3Body: '付款确认后立即收到下载链接。',
  },
  about: {
    title: '关于书架',
    body: '一个小型数字书架，收录中医经典的原版扫描件。每本书都以 PDF 形式交付，内容与原版一致。',
    languageNote: '书籍内容为中文，是原版扫描件，不是阿拉伯语译本。',
  },
  donation: {
    title: '支持书架',
    body: '如果这些内容对你有帮助，可以用一点心意支持书架继续更新。',
    pending: '收款二维码配置中',
    note: '这个占位图会在拿到真实收款码后替换。',
  },
  footer: {
    tagline: '中国古籍数字书架。',
    privacy: '隐私政策',
    terms: '服务条款',
    aiNote: '阿语文案为 AI 起草。',
    paymentNote: '支付通道配置中。',
    rights: '© 2026 Salam Desk. 保留所有权利。',
    navigate: '导航',
  },
  lightbox: {
    close: '关闭',
    prev: '上一页',
    next: '下一页',
  },
  legal: {
    back: '返回商城',
    privacyTitle: '隐私政策',
    termsTitle: '服务条款',
    updated: '最后更新：2026 年 12 月',
    privacy: [
      '商城不需要注册账号，不收集访客姓名、邮箱或手机号。',
      '不接入第三方分析或广告追踪。',
      '付款由外部支付平台处理，我们不保存卡号或支付凭证。',
      '订单数据由支付平台按其政策保存，可在购买回执中查询。',
      '如需删除与购买相关的数据，请通过已公布的渠道联系。',
    ],
    terms: [
      '所有商品均为 PDF 数字书，不是纸质书。',
      '付款确认后开始交付，下载链接仅对当次订单签发。',
      '书籍内容为中文原版扫描件，不是阿拉伯语译本。',
      '未经许可不得转售、复制或分发文件。',
      '退款按支付平台政策及适用法律处理。',
      '支付尚未接通，当前页面不构成有约束力的销售要约。',
    ],
    contactPending: '联系渠道配置中。',
  },
  notFound: {
    title: '页面不存在',
    body: '链接有误，或页面已经移动。',
    cta: '返回书架',
  },
}

export const storeCopy: Record<StoreLang, StoreCopy> = { ar, en, zh }
