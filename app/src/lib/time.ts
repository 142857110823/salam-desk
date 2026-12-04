import { formatDistanceToNow } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import { formatInTimeZone } from 'date-fns-tz'

export const RIYADH_TZ = 'Asia/Riyadh'
export const RIYADH_OFFSET = '+03:00'

export function toDate(value: Date | string | number): Date {
  return value instanceof Date ? value : new Date(value)
}

export function formatRiyadh(
  value: Date | string | number,
  pattern = 'yyyy-MM-dd HH:mm',
  withLocale = false,
): string {
  return formatInTimeZone(
    toDate(value),
    RIYADH_TZ,
    pattern,
    withLocale ? { locale: zhCN } : undefined,
  )
}

export function humanRiyadh(value: Date | string | number): string {
  return formatRiyadh(value, 'M月d日 EEE HH:mm', true)
}

export function shortRiyadh(value: Date | string | number): string {
  return formatRiyadh(value, 'M月d日 HH:mm', true)
}

export function riyadhDateKey(value: Date | string | number): string {
  return formatRiyadh(value, 'yyyy-MM-dd')
}

export function riyadhTimeKey(value: Date | string | number): string {
  return formatRiyadh(value, 'HH:mm')
}

export function riyadhMinutes(value: Date | string | number): number {
  const [hour, minute] = riyadhTimeKey(value).split(':').map(Number)
  return hour * 60 + minute
}

/** 1 = 周一 … 7 = 周日（利雅得时区）。 */
export function riyadhWeekday(value: Date | string | number): number {
  return Number(formatRiyadh(value, 'i'))
}

export function startOfRiyadhDay(value: Date | string | number): Date {
  return new Date(`${riyadhDateKey(value)}T00:00:00${RIYADH_OFFSET}`)
}

export function addDays(value: Date | string | number, days: number): Date {
  return new Date(toDate(value).getTime() + days * 86_400_000)
}

export function addMinutes(value: Date | string | number, minutes: number): Date {
  return new Date(toDate(value).getTime() + minutes * 60_000)
}

export function relativeTime(value: Date | string | number): string {
  return formatDistanceToNow(toDate(value), { addSuffix: true, locale: zhCN })
}

export function isDue(value: string | undefined, now: Date): boolean {
  return !value || new Date(value).getTime() <= now.getTime()
}

export function isWithinLastDays(
  value: string | undefined,
  days: number,
  now: Date,
): boolean {
  if (!value) return false
  const time = new Date(value).getTime()
  return time <= now.getTime() && time >= now.getTime() - days * 86_400_000
}

export function toDatetimeLocalRiyadh(value: Date | string | number): string {
  return formatRiyadh(value, "yyyy-MM-dd'T'HH:mm")
}

export function fromDatetimeLocalRiyadh(value: string): string {
  if (!value) return ''
  return new Date(`${value}:00${RIYADH_OFFSET}`).toISOString()
}
