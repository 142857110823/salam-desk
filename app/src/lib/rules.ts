import { CalculationMethod, Coordinates, Madhab, PrayerTimes } from 'adhan'
import type {
  Evaluation,
  PrayerWindow,
  Rule,
  RuleHit,
  SendStatus,
  Strictness,
} from '../types'
import {
  addMinutes,
  riyadhDateKey,
  riyadhMinutes,
  riyadhWeekday,
  startOfRiyadhDay,
} from './time'

const RIYADH_COORDS = new Coordinates(24.7136, 46.6753)
const PRAYER_PARAMS = CalculationMethod.UmmAlQura()
PRAYER_PARAMS.madhab = Madhab.Shafi

const prayerCache = new Map<string, PrayerWindow[]>()
const hijriMonthCache = new Map<string, number>()

const PRAYER_DEFS: Array<{
  key: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'
  name: string
  nameZh: string
}> = [
  { key: 'fajr', name: 'الفجر', nameZh: '晨礼' },
  { key: 'dhuhr', name: 'الظهر', nameZh: '晌礼' },
  { key: 'asr', name: 'العصر', nameZh: '晡礼' },
  { key: 'maghrib', name: 'المغرب', nameZh: '昏礼' },
  { key: 'isha', name: 'العشاء', nameZh: '宵礼' },
]

export function getPrayerWindows(dayKey: string): PrayerWindow[] {
  const cached = prayerCache.get(dayKey)
  if (cached) return cached

  const date = new Date(`${dayKey}T12:00:00Z`)
  const times = new PrayerTimes(RIYADH_COORDS, date, PRAYER_PARAMS)
  const windows = PRAYER_DEFS.map((definition) => {
    const start = times[definition.key]
    return {
      name: definition.name,
      nameZh: definition.nameZh,
      start,
      end: addMinutes(start, 30),
    }
  })
  prayerCache.set(dayKey, windows)
  return windows
}

export function getHijriMonth(date: Date): number {
  const key = riyadhDateKey(date)
  const cached = hijriMonthCache.get(key)
  if (cached !== undefined) return cached
  const formatted = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
    month: 'numeric',
    timeZone: 'Asia/Riyadh',
  }).format(date)
  const month = Number(formatted)
  hijriMonthCache.set(key, month)
  return month
}

export function isRamadan(date: Date): boolean {
  return getHijriMonth(date) === 9
}

function inRange(value: number, start: number, end: number): boolean {
  return value >= start && value < end
}

function pushHit(
  hits: RuleHit[],
  rule: Rule | undefined,
  severity: 'hard' | 'soft',
  message: string,
): void {
  if (!rule) return
  hits.push({
    ruleId: rule.id,
    label: rule.label,
    severity,
    message,
  })
}

export function evaluateBase(
  date: Date,
  rules: Rule[],
  strictness: Strictness,
): { status: SendStatus; hits: RuleHit[]; prayerKnown: boolean } {
  const active = new Map(
    rules.filter((rule) => rule.enabled).map((rule) => [rule.id, rule]),
  )
  const hits: RuleHit[] = []
  const minutes = riyadhMinutes(date)
  const weekday = riyadhWeekday(date)
  let prayerKnown = true

  if (weekday === 5) {
    if (inRange(minutes, 11 * 60 + 40, 13 * 60)) {
      pushHit(
        hits,
        active.get('jummah'),
        'hard',
        '周五聚礼核心时段（11:40–13:00），严格禁发',
      )
    }
    if (inRange(minutes, 8 * 60, 12 * 60)) {
      pushHit(hits, active.get('friday-morning'), 'soft', '周五上午，建议避开')
    }
    if (inRange(minutes, 14 * 60, 16 * 60)) {
      pushHit(
        hits,
        active.get('friday-afternoon'),
        'soft',
        '周五下午刚恢复，建议谨慎',
      )
    }
  }

  const prayerRule = active.get('prayer')
  if (prayerRule) {
    try {
      const windows = getPrayerWindows(riyadhDateKey(date))
      const current = windows.find(
        (window) => date >= window.start && date < window.end,
      )
      if (current) {
        pushHit(
          hits,
          prayerRule,
          strictness === 'strict' ? 'hard' : 'soft',
          `${current.nameZh}（${current.name}）礼拜时段，建议避开`,
        )
      }
    } catch {
      prayerKnown = false
      pushHit(
        hits,
        prayerRule,
        'soft',
        '礼拜时间未知，建议避开 12:00–13:30',
      )
    }
  }

  const ramadanRule = active.get('ramadan')
  if (ramadanRule) {
    try {
      if (isRamadan(date)) {
        const windows = getPrayerWindows(riyadhDateKey(date))
        const fajr = windows[0].start
        const maghrib = windows[3].start
        if (date >= fajr && date < maghrib) {
          pushHit(
            hits,
            ramadanRule,
            'soft',
            '斋月白天，避免约吃喝、降低打扰',
          )
        }
      }
    } catch {
      prayerKnown = false
    }
  }

  const finalHits =
    strictness === 'strict'
      ? hits.map((hit) =>
          hit.severity === 'soft' ? { ...hit, severity: 'hard' as const } : hit,
        )
      : hits

  const status: SendStatus = finalHits.some(
    (hit) => hit.severity === 'hard',
  )
    ? 'blocked'
    : finalHits.length > 0
      ? 'caution'
      : 'ready'

  return { status, hits: finalHits, prayerKnown }
}

function findNextSafeAt(
  date: Date,
  rules: Rule[],
  strictness: Strictness,
): Date | undefined {
  const step = 5 * 60_000
  const start = Math.ceil(date.getTime() / step) * step
  const limit = date.getTime() + 24 * 3_600_000
  for (let time = start; time <= limit; time += step) {
    const cursor = new Date(time)
    if (evaluateBase(cursor, rules, strictness).status === 'ready') {
      return cursor
    }
  }
  return undefined
}

export function evaluateAt(
  date: Date,
  rules: Rule[],
  strictness: Strictness,
): Evaluation {
  const base = evaluateBase(date, rules, strictness)
  if (base.status === 'ready') {
    return { ...base }
  }
  return {
    ...base,
    nextSafeAt: findNextSafeAt(date, rules, strictness),
  }
}

export function getTodayPrayerWindows(
  now: Date,
): { windows: PrayerWindow[]; known: boolean } {
  try {
    return { windows: getPrayerWindows(riyadhDateKey(now)), known: true }
  } catch {
    return { windows: [], known: false }
  }
}

export function getOutlook(
  now: Date,
  rules: Rule[],
  strictness: Strictness,
  days = 7,
): Array<{
  date: Date
  label: string
  firstSafeAt?: Date
  statusAtNoon: SendStatus
}> {
  const today = startOfRiyadhDay(now)
  const result: Array<{
    date: Date
    label: string
    firstSafeAt?: Date
    statusAtNoon: SendStatus
  }> = []

  for (let index = 0; index < days; index += 1) {
    const dayStart = new Date(today.getTime() + index * 86_400_000)
    const noon = new Date(dayStart.getTime() + 12 * 3_600_000)
    const baseStart = dayStart.getTime() + 8 * 3_600_000
    const start = index === 0 ? Math.max(baseStart, now.getTime()) : baseStart
    const firstSafeAt = findNextSafeAt(
      new Date(start),
      rules,
      strictness,
    )
    result.push({
      date: dayStart,
      label: dayStart.toISOString(),
      firstSafeAt,
      statusAtNoon: evaluateBase(noon, rules, strictness).status,
    })
  }

  return result
}
