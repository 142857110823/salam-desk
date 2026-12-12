import type { StoreLang } from './types'

export interface StoreCopy {
  brand: string
  brandLatin: string
  disclaimer: string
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
    loadMore: string
    showing: string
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
    buyNote: string
    deliveryPending: string
    deliveryPendingNote: string
    previewTitle: string
    previewNote: string
    previewShort: string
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
    neutralNote: string
  }
  donation: {
    title: string
    body: string
    pending: string
    note: string
    accountLabel: string
    scanHint: string
    open: string
  }
  support: {
    title: string
    line: string
    accountLabel: string
    scanHint: string
    close: string
  }
  checkout: {
    title: string
    intro: string
    amountNote: string
    orderLabel: string
    copy: string
    copied: string
    paid: string
    honesty: string
    download: string
    downloadPending: string
    bundleNote: string
    whatsapp: string
    close: string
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
  disclaimer:
    'إخلاء المسؤولية: مواد صينية أصلية للاطلاع والبحث فقط، ولا تُعد نصيحة طبية أو قانونية أو دينية.',
  navLibrary: 'المكتبة',
  navCategories: 'التصنيفات',
  navAbout: 'عن المكتبة',
  navDonation: 'الدعم',
  languageLabel: 'اللغة',
  hero: {
    eyebrow: 'مكتبة رقمية · نسخ مصوّرة',
    title: 'مكتبة صينية رقمية.',
    subtitle:
      'مجموعة واسعة من الكتب والمخطوطات الصينية المصورة، من الطب التقليدي إلى الدراسات الثقافية والتاريخية. تُسلَّم كملفات PDF بعد الدفع.',
    ctaPrimary: 'تصفّح المكتبة',
    ctaSecondary: 'كيف يعمل المتجر؟',
    statBooks: 'كتابًا',
    statPages: 'صفحة',
    statFormat: 'صيغة PDF',
    paymentBanner: 'الدفع عبر Alipay متاح لبعض الكتب الآن — بقية المكتبة قيد الرفع.',
  },
  library: {
    eyebrow: 'المكتبة',
    title: 'اختر كتابك',
    search: 'ابحث بالعنوان أو التصنيف...',
    all: 'الكل',
    emptyTitle: 'لا توجد نتائج',
    emptyBody: 'جرّب كلمة بحث أخرى أو اختر تصنيفًا مختلفًا.',
    clear: 'مسح البحث',
    loadMore: 'عرض المزيد',
    showing: 'عرض {shown} من {total}',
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
    buy: 'الشراء عبر Alipay',
    buyNote: 'بعد الدفع اضغط «لقد دفعت» لعرض رابط التنزيل.',
    deliveryPending: 'رابط التنزيل قيد التجهيز',
    deliveryPendingNote: 'لم يُرفع ملف هذا الكتاب بعد. سيظهر زر الشراء فور تجهيز رابط التنزيل.',
    previewTitle: 'معاينة من داخل الكتاب',
    previewNote: 'ثلاث صفحات من منتصف الكتاب، كما هي في النسخة الأصلية.',
    previewShort: 'الصفحات المتاحة من الكتاب، كما هي في النسخة الأصلية.',
    languageNote: 'هذه نسخة صينية أصلية ممسوحة ضوئيًا، وليست ترجمة عربية.',
    bundleContents: 'محتويات المجموعة',
    related: 'كتب أخرى من نفس التصنيف',
    pageLabel: 'صفحة {page}',
    openPreview: 'تكبير الصفحة',
  },
  trust: {
    title: 'لماذا هذه المكتبة؟',
    instantTitle: 'تسليم فوري',
    instantBody: 'بعد الدفع اضغط زر التنزيل لتحصل على ملف PDF مباشرة.',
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
    step2Body: 'امسح رمز Alipay الظاهر في صفحة الكتاب وأكمل التحويل.',
    step3Title: 'حمّل ملف PDF',
    step3Body: 'اضغط «لقد دفعت» ثم نزّل ملف PDF مباشرة.',
  },
  about: {
    title: 'عن المكتبة',
    body: 'مكتبة رقمية تضم نسخًا مصورة من كتب ومخطوطات صينية في الطب والثقافة والتاريخ. كل كتاب يُسلَّم كملف PDF كما هو في نسخته الأصلية.',
    languageNote: 'محتوى الكتب باللغة الصينية؛ هذه نسخ أصلية وليست ترجمات.',
    neutralNote:
      'المعروض مواد تاريخية وثقافية تُعرض كما وردت في الأصل، ولا يمثل دعوة إلى ممارسة دينية أو طبية.',
  },
  donation: {
    title: 'ادعم المكتبة',
    body: 'أي دعم بسيط هو لطف كبير.',
    pending: 'رمز Alipay قيد التجهيز',
    note: 'امسح رمز Alipay للمساهمة.',
    accountLabel: 'اسم الحساب',
    scanHint: 'افتح تطبيق Alipay ثم امسح الرمز.',
    open: 'عرض رمز الدعم',
  },
  support: {
    title: 'ادعم المكتبة',
    line: 'أي دعم بسيط هو لطف كبير.',
    accountLabel: 'اسم الحساب',
    scanHint: 'افتح تطبيق Alipay ثم امسح الرمز.',
    close: 'إغلاق',
  },
  checkout: {
    title: 'الدفع عبر Alipay',
    intro: 'امسح الرمز وأكمل التحويل، وأضف رقم الطلب في ملاحظة الدفع.',
    amountNote: 'السعر بالريال السعودي؛ قد يعرض Alipay مبلغًا مختلفًا باليوان حسب سعر الصرف.',
    orderLabel: 'رقم الطلب',
    copy: 'نسخ',
    copied: 'تم النسخ',
    paid: 'لقد دفعت — اعرض التنزيل',
    honesty: 'لا يمكن للموقع التحقق من التحويل تلقائيًا؛ فتح التنزيل يعني أنك أكملت الدفع.',
    download: 'تنزيل PDF',
    downloadPending: 'رابط التنزيل غير متوفر بعد.',
    bundleNote: 'هذه المجموعة تضم ملفين؛ نزّل كل ملف على حدة.',
    whatsapp: 'إرسال رقم الطلب عبر WhatsApp',
    close: 'إغلاق',
  },
  footer: {
    tagline: 'مكتبة رقمية للكتب والمخطوطات الصينية.',
    privacy: 'الخصوصية',
    terms: 'الشروط',
    aiNote: 'صيغت النصوص العربية بمساعدة الذكاء الاصطناعي.',
    paymentNote: 'الدفع عبر Alipay.',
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
      'يُتاح رابط التحميل بعد أن يؤكد المشتري إتمام الدفع؛ ولا يتحقق الموقع من التحويل تلقائيًا.',
      'محتوى الكتب باللغة الصينية كما ورد في النسخ الأصلية، وليس ترجمة عربية.',
      'لا يجوز إعادة بيع الملفات أو نسخها أو توزيعها دون إذن.',
      'المعروض مواد ثقافية وتاريخية، ولا يمثل دعوة إلى ممارسة دينية أو طبية.',
      'لا تُرد المدفوعات بعد بدء التنزيل، إلا إذا كان الملف معيبًا.',
      'الدفع يتم عبر تحويل Alipay، ويُعد إتمام التحويل موافقة على هذه الشروط.',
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
  disclaimer:
    'Disclaimer: Original Chinese scans for reference and research only; not medical, legal, or religious advice.',
  navLibrary: 'Library',
  navCategories: 'Categories',
  navAbout: 'About',
  navDonation: 'Support',
  languageLabel: 'Language',
  hero: {
    eyebrow: 'Digital library · Original scans',
    title: 'A Chinese digital library.',
    subtitle:
      'A wide collection of scanned Chinese books and manuscripts, from traditional medicine to cultural and historical studies. Delivered as PDF after payment.',
    ctaPrimary: 'Browse the library',
    ctaSecondary: 'How it works',
    statBooks: 'books',
    statPages: 'pages',
    statFormat: 'PDF format',
    paymentBanner: 'Alipay checkout is live for part of the library — the rest is uploading.',
  },
  library: {
    eyebrow: 'Library',
    title: 'Choose your book',
    search: 'Search by title or category...',
    all: 'All',
    emptyTitle: 'No results',
    emptyBody: 'Try a different keyword or category.',
    clear: 'Clear search',
    loadMore: 'Show more',
    showing: 'Showing {shown} of {total}',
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
    buy: 'Buy with Alipay',
    buyNote: 'After paying, tap “I have paid” to reveal the download link.',
    deliveryPending: 'Download link coming soon',
    deliveryPendingNote: 'This book has not been uploaded yet. The buy button will appear once its download link is ready.',
    previewTitle: 'Inside the book',
    previewNote: 'Three pages from the middle of the book, exactly as scanned.',
    previewShort: 'The available pages from the book, exactly as scanned.',
    languageNote: 'This is an original Chinese scan, not an Arabic translation.',
    bundleContents: 'Included in this set',
    related: 'More in this category',
    pageLabel: 'Page {page}',
    openPreview: 'Enlarge page',
  },
  trust: {
    title: 'Why this library?',
    instantTitle: 'Instant delivery',
    instantBody: 'After paying, tap the download button to get the PDF right away.',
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
    step2Body: 'Scan the Alipay code on the book page and complete the transfer.',
    step3Title: 'Download the PDF',
    step3Body: 'Tap “I have paid”, then download the PDF directly.',
  },
  about: {
    title: 'About the library',
    body: 'A digital library of scanned Chinese books and manuscripts in medicine, culture, and history. Every book is delivered as a PDF exactly as it appears in its original edition.',
    languageNote: 'The books are in Chinese. These are original scans, not Arabic translations.',
    neutralNote:
      'The materials are historical and cultural documents presented as they were written; they are not an invitation to religious or medical practice.',
  },
  donation: {
    title: 'Support the library',
    body: 'Any little support is a great kindness.',
    pending: 'Alipay QR coming soon',
    note: 'Scan the Alipay code to contribute.',
    accountLabel: 'Account name',
    scanHint: 'Open the Alipay app and scan the code.',
    open: 'View support QR',
  },
  support: {
    title: 'Support the library',
    line: 'Any little support is a great kindness.',
    accountLabel: 'Account name',
    scanHint: 'Open the Alipay app and scan the code.',
    close: 'Close',
  },
  checkout: {
    title: 'Pay with Alipay',
    intro: 'Scan the code and complete the transfer; add the order code in the payment note.',
    amountNote: 'The price is in SAR; Alipay may show a different CNY amount based on its exchange rate.',
    orderLabel: 'Order code',
    copy: 'Copy',
    copied: 'Copied',
    paid: 'I have paid — show download',
    honesty: 'This site cannot verify the transfer automatically; opening the download means you have paid.',
    download: 'Download PDF',
    downloadPending: 'The download link is not available yet.',
    bundleNote: 'This set contains two files; download each file separately.',
    whatsapp: 'Send the order code on WhatsApp',
    close: 'Close',
  },
  footer: {
    tagline: 'A digital library of Chinese books and manuscripts.',
    privacy: 'Privacy',
    terms: 'Terms',
    aiNote: 'Arabic copy was drafted with AI assistance.',
    paymentNote: 'Payment via Alipay.',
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
      'The download link is shown after the buyer confirms payment; the site does not verify transfers automatically.',
      'Book content is in Chinese as captured in the original editions; it is not an Arabic translation.',
      'Files may not be resold, copied, or redistributed without permission.',
      'The materials are cultural and historical content, not an invitation to religious or medical practice.',
      'Payments are not refunded once the download has started, unless the file is defective.',
      'Payment is made by Alipay transfer, and completing the transfer constitutes acceptance of these terms.',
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
  disclaimer: '免责声明：中文原版扫描资料，仅供研究与参考；不构成医疗、法律或宗教建议。',
  navLibrary: '书架',
  navCategories: '分类',
  navAbout: '关于',
  navDonation: '支持',
  languageLabel: '语言',
  hero: {
    eyebrow: '数字书架 · 原版扫描',
    title: '中文数字书架。',
    subtitle: '收录中医、文化、历史等中文原版扫描书与手稿，付款后以 PDF 形式交付。',
    ctaPrimary: '浏览书架',
    ctaSecondary: '如何购买',
    statBooks: '本书',
    statPages: '页',
    statFormat: 'PDF 格式',
    paymentBanner: '部分书籍已支持支付宝付款 — 其余书籍正在上传。',
  },
  library: {
    eyebrow: '书架',
    title: '选择一本书',
    search: '按书名或分类搜索...',
    all: '全部',
    emptyTitle: '没有结果',
    emptyBody: '换一个关键词或分类试试。',
    clear: '清除搜索',
    loadMore: '加载更多',
    showing: '已显示 {shown} / {total}',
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
    buy: '支付宝购买',
    buyNote: '付款后点击「我已完成付款」显示下载链接。',
    deliveryPending: '下载链接配置中',
    deliveryPendingNote: '本书文件尚未上传；下载链接就绪后会显示购买按钮。',
    previewTitle: '书内预览',
    previewNote: '取自书本中部的三页，与原扫描件一致。',
    previewShort: '书中可用页面，与原扫描件一致。',
    languageNote: '本书为中文原版扫描件，不是阿拉伯语译本。',
    bundleContents: '套装包含',
    related: '同类书籍',
    pageLabel: '第 {page} 页',
    openPreview: '放大查看',
  },
  trust: {
    title: '为什么选择这里？',
    instantTitle: '即时交付',
    instantBody: '付款后点击下载按钮，立即拿到 PDF。',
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
    step2Body: '在书籍页扫描支付宝收款码并完成转账。',
    step3Title: '下载 PDF',
    step3Body: '点击「我已完成付款」，然后直接下载 PDF。',
  },
  about: {
    title: '关于书架',
    body: '一个数字书架，收录中医、文化与历史类中文原版扫描书与手稿。每本书都以 PDF 形式交付，内容与原版一致。',
    languageNote: '书籍内容为中文，是原版扫描件，不是阿拉伯语译本。',
    neutralNote: '展示内容为历史与文化资料，按原貌呈现，不构成宗教或医疗实践指引。',
  },
  donation: {
    title: '支持书架',
    body: '任何一点资助都是莫大的善意。',
    pending: 'Alipay 收款码配置中',
    note: '打开支付宝扫一扫即可支持。',
    accountLabel: '收款账号',
    scanHint: '打开支付宝 App，扫描二维码。',
    open: '查看收款码',
  },
  support: {
    title: '支持书架',
    line: '任何一点资助都是莫大的善意。',
    accountLabel: '收款账号',
    scanHint: '打开支付宝 App，扫描二维码。',
    close: '关闭',
  },
  checkout: {
    title: '支付宝付款',
    intro: '扫码完成转账，并在转账备注里填写订单号。',
    amountNote: '标价为沙特里亚尔；支付宝可能按汇率显示不同的人民币金额。',
    orderLabel: '订单号',
    copy: '复制',
    copied: '已复制',
    paid: '我已完成付款，显示下载',
    honesty: '本站无法自动核对到账；打开下载即视为你已完成付款。',
    download: '下载 PDF',
    downloadPending: '下载链接暂未配置。',
    bundleNote: '本套装包含两个文件，请分别下载。',
    whatsapp: '通过 WhatsApp 发送订单号',
    close: '关闭',
  },
  footer: {
    tagline: '中文书籍与手稿数字书架。',
    privacy: '隐私政策',
    terms: '服务条款',
    aiNote: '阿语文案为 AI 起草。',
    paymentNote: '支付宝收款。',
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
      '买家确认付款后显示下载链接；本站不会自动核对转账。',
      '书籍内容为中文原版扫描件，不是阿拉伯语译本。',
      '未经许可不得转售、复制或分发文件。',
      '展示内容为文化与历史资料，不构成宗教或医疗实践指引。',
      '开始下载后不退款，文件损坏除外。',
      '通过支付宝转账付款，完成转账即视为接受本条款。',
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
