import type { Lead, Product, Rule, Settings, Template } from '../types'

export const defaultRules: Rule[] = [
  {
    id: 'jummah',
    type: 'jummah',
    label: '周五聚礼禁发',
    description:
      '保守设定：周五 11:40–13:00 一律不发消息、不约见。实际聚礼时间以当地清真寺公告为准。',
    severity: 'hard',
    source: '原始截图② · 沙特商务时段指南（AI 建议，未核实）',
    confidence: 'medium',
    verified: false,
    enabled: true,
    dayOfWeek: 5,
    start: '11:40',
    end: '13:00',
  },
  {
    id: 'friday-morning',
    type: 'friday_morning',
    label: '周五上午避开',
    description:
      '周五 08:00–12:00 人们在做聚礼前准备，商铺多未营业；作为软提醒，可在填写理由后继续。',
    severity: 'soft',
    source: '原始截图②（AI 建议，未核实）',
    confidence: 'medium',
    verified: false,
    enabled: true,
    dayOfWeek: 5,
    start: '08:00',
    end: '12:00',
  },
  {
    id: 'friday-afternoon',
    type: 'friday_afternoon',
    label: '周五下午谨慎',
    description:
      '周五 14:00–16:00 社会节奏刚恢复，对方可能仍在家庭午餐或休息。',
    severity: 'soft',
    source: '原始截图②（AI 建议，未核实）',
    confidence: 'medium',
    verified: false,
    enabled: true,
    dayOfWeek: 5,
    start: '14:00',
    end: '16:00',
  },
  {
    id: 'prayer',
    type: 'prayer',
    label: '每日五次礼拜',
    description:
      '每次礼拜开始后的 30 分钟内不打扰。严格模式下升级为禁发；宽松模式仅提醒。',
    severity: 'soft',
    source: '原始截图②（AI 建议）+ adhan Umm Al-Qura 计算',
    confidence: 'medium',
    verified: false,
    enabled: true,
  },
  {
    id: 'ramadan',
    type: 'ramadan',
    label: '斋月白天',
    description:
      '斋月白天避免约吃喝、降低打扰。严格模式下升级为禁发；宽松模式仅提醒。',
    severity: 'soft',
    source: '原始截图②（AI 建议，未核实）',
    confidence: 'medium',
    verified: false,
    enabled: true,
  },
]

export type DefaultTemplate = Omit<Template, 'id' | 'createdAt'>

export const defaultTemplates: DefaultTemplate[] = [
  {
    demo: true,
    stage: 'greet',
    variant: 'msa',
    title: '周五寒暄 · 标准阿语',
    bodyAr: 'السلام عليكم، كيف حالك؟ إن شاء الله بخير؟',
    bodyZh: '愿你平安，你好吗？但愿一切安好。',
    translit: 'As-salāmu ʿalaykum, kayfa ḥāluk? In shāʾ Allāh bikhayr?',
    variables: [],
    riskLevel: 'low',
  },
  {
    demo: true,
    stage: 'greet',
    variant: 'saudi',
    title: '周五寒暄 · 沙特口语',
    bodyAr: 'السلام عليكم، شلونك؟ إن شاء الله بخير؟',
    bodyZh: '你好，怎么样？但愿一切都好。',
    translit: 'As-salāmu ʿalaykum, shlōnak? In shāʾ Allāh bikhayr?',
    variables: [],
    riskLevel: 'low',
  },
  {
    demo: true,
    stage: 'greet',
    variant: 'msa',
    title: '请求聊几句',
    bodyAr: 'هل يناسبك أن نتحدث قليلًا؟',
    bodyZh: '方便我们聊几句吗？',
    translit: 'Hal yunāsibuk an nataḥaddath qalīlan?',
    variables: [],
    riskLevel: 'low',
  },
  {
    demo: true,
    stage: 'intro',
    variant: 'msa',
    title: '引出电子书 · 直接版',
    bodyAr: 'عندي كتاب إلكتروني بعنوان «{{book}}»، وأتوقع أنه قد يهمك.',
    bodyZh: '我有一本电子书《{{book}}》，我觉得你可能会感兴趣。',
    translit:
      'ʿIndī kitāb ilikturūnī bi-ʿunwān «{{book}}», wa-atawaqqaʿ annahu qad yuhimmuk.',
    variables: ['book'],
    riskLevel: 'medium',
    note: '先确认对方愿意聊，再引出书；不要一上来发购买链接。',
  },
  {
    demo: true,
    stage: 'ask_consent',
    variant: 'msa',
    title: '请求发简介',
    bodyAr: 'هل يناسبك أن أرسل لك رابطًا فيه نبذة مختصرة عن الكتاب؟',
    bodyZh: '方便我发你一个链接，里面有书的简短介绍吗？',
    translit:
      'Hal yunāsibuk an ursila laka rābiṭan fīhi nubdha mukhtaṣara ʿan al-kitāb?',
    variables: [],
    riskLevel: 'medium',
    note: '对方同意后才能发链接；这是发送前闸门的硬检查项。',
  },
  {
    demo: true,
    stage: 'buy',
    variant: 'msa',
    title: '请求购买 · 标准阿语',
    bodyAr:
      'لا أريد أن أضغط عليك، ولكن إذا كان الموضوع يناسبك، يسعدني كثيرًا أن تدعمني بشراء نسخة من كتابي الإلكتروني.',
    bodyZh:
      '我不想给你压力，但如果这个主题适合你，我会很高兴你支持我买一本电子书。',
    translit:
      'Lā urīd an aḍghaṭa ʿalayk, wa-lākin idhā kāna al-mawḍūʿ yunāsibuk, yusʿidunī kathīran an tadʿamanī bi-shirāʾ nuskha min kitābī al-ilikturūnī.',
    variables: [],
    riskLevel: 'high',
    note: '语气核心是“不施压 + 给对方拒绝空间”。',
  },
  {
    demo: true,
    stage: 'buy',
    variant: 'saudi',
    title: '请求购买 · 沙特口语',
    bodyAr:
      'ما ودي أضغط عليك، بس إذا الموضوع يناسبك، يسعدني كثيرًا لو تدعمني وتشتري نسخة. أي دعم منك يعني لي الكثير.',
    bodyZh:
      '我不想给你压力，但如果主题合适，我很乐意你支持我买一本。你的任何支持对我都很重要。',
    translit:
      'Mā widdī aḍghaṭ ʿalayk, bas idhā al-mawḍūʿ yunāsibuk, yisʿidnī kithīr law tidʿamnī wa tishtirī nuskha. Ayy daʿm mink yaʿnī lī al-kathīr.',
    variables: [],
    riskLevel: 'high',
  },
  {
    demo: true,
    stage: 'price',
    variant: 'msa',
    title: '报价与支付 · 安全版',
    bodyAr: 'سعره {{price}} ريال، والدفع عبر رابط دفع آمن.',
    bodyZh: '价格是 {{price}} 里亚尔，可通过安全支付链接付款。',
    translit: 'Siʿruhu {{price}} riyāl, wa-al-dafʿ ʿabr rābiṭ dafʿ āmin.',
    variables: ['price'],
    riskLevel: 'high',
    note: '统一写“安全支付链接”，不写具体支付方式；真实通道确定前不要承诺任何付款方式。',
  },
  {
    demo: true,
    stage: 'send_link',
    variant: 'msa',
    title: '发送结账链接',
    bodyAr: 'إذا تحب، أرسل لك رابط الشراء مباشرة: {{link}}',
    bodyZh: '如果你愿意，我直接发你购买链接：{{link}}',
    translit: 'Idhā tuḥibb, ursil laka rābiṭ al-shirāʾ mubāshara: {{link}}',
    variables: ['link'],
    riskLevel: 'high',
    note: '发送前必须确认对方已同意接收链接。',
  },
  {
    demo: true,
    stage: 'thanks',
    variant: 'msa',
    title: '收尾感谢',
    bodyAr:
      'شكرًا جزيلًا على وقتك، وأقدّر أي دعم منك. الله يعطيك العافية.',
    bodyZh:
      '非常感谢你的时间，我很感激你的任何支持。愿真主赐你健康。',
    translit:
      'Shukran jazīlan ʿalā waqtik, wa uqaddir ayy daʿm mink. Allāh yuʿṭīk al-ʿāfiya.',
    variables: [],
    riskLevel: 'low',
  },
  {
    demo: true,
    stage: 'thanks',
    variant: 'msa',
    title: '成交后感谢',
    bodyAr:
      'شكرًا جزيلًا على ثقتك! أتمنى أن يفيدك الكتاب. إذا كان لديك أي سؤال، أنا هنا.',
    bodyZh:
      '非常感谢你的信任！希望这本书对你有帮助。如果有任何问题，我都在。',
    translit:
      'Shukran jazīlan ʿalā thiqatik! Atamannā an yufīdak al-kitāb. Idhā kāna ladayk ayy suʾāl, anā hunā.',
    variables: [],
    riskLevel: 'low',
  },
  {
    demo: true,
    stage: 'follow_up_3d',
    variant: 'msa',
    title: '3 天轻跟进',
    bodyAr:
      'السلام عليكم، أتمنى أن تكون بخير. هل وصلتك رسالتي السابقة؟ لا أريد أن أزعجك، فقط أردت التأكد.',
    bodyZh:
      '愿你平安，希望一切都好。之前的信息收到了吗？不想打扰你，只是想确认一下。',
    translit:
      'As-salāmu ʿalaykum, atamannā an takūn bikhayr. Hal waṣalatka risālatī al-sābiqa? Lā urīd an uzʿijak, faqaṭ aradt al-taʾakkud.',
    variables: [],
    riskLevel: 'medium',
    note: '同一客户最多 1 次；连续 2 次无回复应暂停。',
  },
  {
    demo: true,
    stage: 'follow_up_7d',
    variant: 'msa',
    title: '7 天轻问 · 对方说过 إن شاء الله',
    bodyAr:
      'السلام عليكم، أتمنى أنك بخير. إذا كان الموضوع لا يناسبك الآن، لا مشكلة أبدًا. شكرًا لوقتك.',
    bodyZh:
      '愿你平安，希望都好。如果这个主题现在不适合你，完全没关系。谢谢你的时间。',
    translit:
      'As-salāmu ʿalaykum, atamannā annak bikhayr. Idhā kāna al-mawḍūʿ lā yunāsibuk al-ān, lā mushkila abadan. Shukran li-waqtik.',
    variables: [],
    riskLevel: 'low',
    note: '对方说 إن شاء الله 不等于答应购买；7 天后最多轻问 1 次，之后不再提醒。',
  },
  {
    demo: true,
    stage: 'follow_up_7d',
    variant: 'msa',
    title: '重新激活 · 不施压',
    bodyAr:
      'السلام عليكم، أتمنى أنك بخير. هل ما زال الموضوع يهمك؟ إذا لا، لا مشكلة أبدًا.',
    bodyZh:
      '愿你平安，希望都好。这个主题你还感兴趣吗？如果不，完全没关系。',
    translit:
      'As-salāmu ʿalaykum, atamannā annak bikhayr. Hal mā zāla al-mawḍūʿ yuhimmuk? Idhā lā, lā mushkila abadan.',
    variables: [],
    riskLevel: 'medium',
  },
]

export function defaultLeads(now: Date): Array<Omit<Lead, 'id'>> {
  const iso = (offsetMs: number) => new Date(now.getTime() + offsetMs).toISOString()
  const hour = 3_600_000
  const day = 24 * hour

  return [
    {
      demo: true,
      name: '示例客户 · 阿卜杜拉',
      waE164: '+966500000001',
      country: '沙特',
      variant: 'saudi',
      genderKnown: 'male',
      stage: 'greeted',
      consentToLink: false,
      lastContactAt: iso(-2 * day),
      nextActionAt: iso(-1 * hour),
      source: 'WhatsApp 主动私聊',
      note: '演示数据。已寒暄，下一步引出电子书；不要直接发链接。',
      createdAt: iso(-5 * day),
    },
    {
      demo: true,
      name: '示例客户 · 法蒂玛',
      waE164: '+966500000002',
      country: '沙特',
      variant: 'msa',
      genderKnown: 'female',
      stage: 'intro',
      consentToLink: false,
      lastContactAt: iso(-3 * day),
      nextActionAt: iso(-2 * hour),
      source: '穆斯林电商平台',
      note: '演示数据。已发简介，等待回复；异性沟通保持礼貌距离，不聊对方女性家庭成员。',
      createdAt: iso(-8 * day),
    },
    {
      demo: true,
      name: '示例客户 · 优素福',
      waE164: '+966500000003',
      country: '沙特',
      variant: 'saudi',
      genderKnown: 'male',
      stage: 'new',
      consentToLink: false,
      nextActionAt: iso(20 * hour),
      source: 'WhatsApp 群组',
      note: '演示数据。尚未首次接触，建议周五 16:00 后或周六再联系。',
      createdAt: iso(-1 * day),
    },
    {
      demo: true,
      name: '示例客户 · 努拉',
      waE164: '+966500000004',
      country: '沙特',
      variant: 'msa',
      genderKnown: 'female',
      stage: 'quoted',
      consentToLink: true,
      lastContactAt: iso(-1 * day),
      lastReplyAt: iso(-12 * hour),
      nextActionAt: iso(-30 * 60_000),
      source: '转介绍',
      note: '演示数据。已同意收链接，已报价，等待付款。',
      createdAt: iso(-12 * day),
    },
    {
      demo: true,
      name: '示例客户 · 哈立德',
      waE164: '+966500000005',
      country: '沙特',
      variant: 'saudi',
      genderKnown: 'male',
      stage: 'paused',
      consentToLink: false,
      lastContactAt: iso(-10 * day),
      nextActionAt: iso(-5 * day),
      source: 'WhatsApp 主动私聊',
      note: '演示数据。连续两次无回复，已暂停；不要继续追。',
      createdAt: iso(-20 * day),
    },
    {
      demo: true,
      name: '示例客户 · 玛丽亚姆',
      waE164: '+966500000006',
      country: '沙特',
      variant: 'msa',
      genderKnown: 'female',
      stage: 'consented',
      consentToLink: true,
      lastContactAt: iso(-2 * day),
      lastReplyAt: iso(-1 * day),
      nextActionAt: iso(-3 * hour),
      source: 'Instagram',
      note: '演示数据。已同意收链接，下一步发送结账链接。',
      createdAt: iso(-6 * day),
    },
  ]
}

export function defaultProducts(now: Date): Array<Omit<Product, 'id'>> {
  const createdAt = now.toISOString()
  const base = {
    demo: true,
    priceSar: 49,
    checkoutUrl: '',
    sampleUrl: '',
    sourceLanguage: 'zh' as const,
    flags: {
      religiousClear: false,
      politicalClear: false,
      alcoholPorkClear: false,
      sexualClear: false,
    },
    createdAt,
  }

  return [
    {
      ...base,
      titleZh: '示例电子书 A · 可测试',
      titleAr: 'كتاب تجريبي أ',
      titleEn: 'Sample Ebook A',
      descZh:
        '演示数据。这本书用于测试发送流程，不代表真实商品，也不要对外销售。',
      descAr:
        'بيانات تجريبية. هذا الكتاب مخصص لاختبار تدفق الإرسال فقط، وليس منتجًا حقيقيًا.',
      descEn:
        'Demo data. This book is for testing the send flow only; it is not a real product.',
      translationStatus: 'done',
      flags: {
        religiousClear: true,
        politicalClear: true,
        alcoholPorkClear: true,
        sexualClear: true,
      },
      status: 'ready',
    },
    {
      ...base,
      titleZh: '示例电子书 B · 待翻译',
      titleAr: 'كتاب تجريبي ب',
      titleEn: 'Sample Ebook B',
      descZh: '演示数据。中文原稿，阿语翻译待安排。',
      descAr: 'بيانات تجريبية. الترجمة العربية قيد الانتظار.',
      descEn: 'Demo data. Chinese manuscript; Arabic translation pending.',
      translationStatus: 'pending',
      status: 'draft',
    },
    {
      ...base,
      titleZh: '示例电子书 C · 翻译中',
      titleAr: 'كتاب تجريبي ج',
      titleEn: 'Sample Ebook C',
      descZh: '演示数据。中文原稿，阿语翻译进行中。',
      descAr: 'بيانات تجريبية. الترجمة العربية قيد التنفيذ.',
      descEn: 'Demo data. Chinese manuscript; Arabic translation in progress.',
      translationStatus: 'in_progress',
      status: 'draft',
    },
    {
      ...base,
      titleZh: '示例电子书 D · 待翻译',
      titleAr: 'كتاب تجريبي د',
      titleEn: 'Sample Ebook D',
      descZh: '演示数据。中文原稿，阿语翻译待安排。',
      descAr: 'بيانات تجريبية. الترجمة العربية قيد الانتظار.',
      descEn: 'Demo data. Chinese manuscript; Arabic translation pending.',
      translationStatus: 'pending',
      status: 'draft',
    },
    {
      ...base,
      titleZh: '示例电子书 E · 待翻译',
      titleAr: 'كتاب تجريبي هـ',
      titleEn: 'Sample Ebook E',
      descZh: '演示数据。中文原稿，阿语翻译待安排。',
      descAr: 'بيانات تجريبية. الترجمة العربية قيد الانتظار.',
      descEn: 'Demo data. Chinese manuscript; Arabic translation pending.',
      translationStatus: 'pending',
      status: 'draft',
    },
    {
      ...base,
      titleZh: '示例电子书 F · 待翻译',
      titleAr: 'كتاب تجريبي و',
      titleEn: 'Sample Ebook F',
      descZh: '演示数据。中文原稿，阿语翻译待安排。',
      descAr: 'بيانات تجريبية. الترجمة العربية قيد الانتظار.',
      descEn: 'Demo data. Chinese manuscript; Arabic translation pending.',
      translationStatus: 'pending',
      status: 'draft',
    },
  ]
}

export function defaultSettings(now: Date): Omit<Settings, 'id'> {
  return {
    city: '利雅得',
    country: '沙特',
    strictness: 'normal',
    digits: 'western',
    lastExportedAt: undefined,
    demoSeeded: true,
    createdAt: now.toISOString(),
  }
}
