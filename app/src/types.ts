export type Stage =
  | 'new'
  | 'greeted'
  | 'intro'
  | 'consented'
  | 'quoted'
  | 'paid'
  | 'paused'

export type Variant = 'msa' | 'saudi'

export type TemplateStage =
  | 'greet'
  | 'intro'
  | 'ask_consent'
  | 'buy'
  | 'price'
  | 'send_link'
  | 'thanks'
  | 'follow_up_3d'
  | 'follow_up_7d'

export type RiskLevel = 'low' | 'medium' | 'high'
export type Severity = 'hard' | 'soft'
export type SendStatus = 'ready' | 'caution' | 'blocked'
export type Strictness = 'normal' | 'strict'
export type RuleType =
  | 'jummah'
  | 'friday_morning'
  | 'friday_afternoon'
  | 'prayer'
  | 'ramadan'

export type SourceLanguage = 'zh' | 'en' | 'ar'
export type TranslationStatus = 'pending' | 'in_progress' | 'done'

export interface Lead {
  id?: number
  demo?: boolean
  name: string
  waE164?: string
  country: string
  variant: Variant
  genderKnown?: 'male' | 'female' | 'unknown'
  stage: Stage
  consentToLink: boolean
  lastContactAt?: string
  lastReplyAt?: string
  nextActionAt?: string
  doNotDisturb?: boolean
  source: string
  note?: string
  createdAt: string
  deletedAt?: string
}

export interface Template {
  id?: number
  demo?: boolean
  stage: TemplateStage
  variant: Variant
  title: string
  bodyAr: string
  bodyZh: string
  translit: string
  variables: string[]
  riskLevel: RiskLevel
  note?: string
  createdAt: string
}

export interface MessageLog {
  id?: number
  demo?: boolean
  leadId: number
  templateId: number
  productId?: number
  renderedText: string
  channel: 'wa_link' | 'manual'
  sentAt: string
  gateResult: 'pass' | 'override'
  overrideReason?: string
  confirmedSent?: boolean
}

export interface SendPlan {
  id?: number
  leadId: number
  plannedAtRiyadh: string
  ruleIds: string[]
  status: 'planned' | 'sent' | 'skipped'
  skipReason?: string
}

export interface Rule {
  id: string
  type: RuleType
  label: string
  description: string
  severity: Severity
  source: string
  confidence: 'high' | 'medium' | 'low'
  verified: boolean
  enabled: boolean
  dayOfWeek?: number
  start?: string
  end?: string
}

export interface PrayerWindow {
  name: string
  nameZh: string
  start: Date
  end: Date
}

export interface Product {
  id?: number
  demo?: boolean
  titleZh: string
  titleAr: string
  titleEn: string
  descZh: string
  descAr: string
  descEn: string
  priceSar: number
  checkoutUrl: string
  sampleUrl?: string
  coverDataUrl?: string
  sourceLanguage: SourceLanguage
  translationStatus: TranslationStatus
  flags: {
    religiousClear: boolean
    politicalClear: boolean
    alcoholPorkClear: boolean
    sexualClear: boolean
  }
  status: 'draft' | 'ready'
  createdAt: string
}

export interface Order {
  id?: number
  demo?: boolean
  productId: number
  leadId?: number
  provider: string
  providerOrderId: string
  amount: number
  currency: string
  status: 'paid' | 'pending' | 'refunded'
  paidAt: string
  note?: string
}

export interface Settings {
  id?: number
  city: string
  country: string
  strictness: Strictness
  digits: 'western' | 'arabic'
  exportReminderAt?: string
  lastExportedAt?: string
  demoSeeded: boolean
  createdAt: string
}

export interface RuleHit {
  ruleId: string
  label: string
  severity: Severity
  message: string
}

export interface Evaluation {
  status: SendStatus
  hits: RuleHit[]
  nextSafeAt?: Date
  prayerKnown: boolean
}
