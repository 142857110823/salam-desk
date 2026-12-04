import { describe, expect, it } from 'vitest'
import { defaultRules } from '../data/defaults'
import { evaluateAt, evaluateBase, getHijriMonth } from './rules'
import { formatRiyadh } from './time'

describe('rules engine', () => {
  it('blocks Friday Jummah core window', () => {
    const date = new Date('2026-12-04T08:45:00Z') // 11:45 Riyadh
    const result = evaluateBase(date, defaultRules, 'normal')
    expect(result.status).toBe('blocked')
    expect(result.hits.some((hit) => hit.ruleId === 'jummah')).toBe(true)
  })

  it('allows Friday after 16:00 when no prayer is active', () => {
    const date = new Date('2026-12-04T14:00:00Z') // 17:00 Riyadh
    const result = evaluateBase(date, defaultRules, 'normal')
    expect(result.status).toBe('ready')
  })

  it('cautions on Friday morning in normal mode', () => {
    const date = new Date('2026-12-04T05:30:00Z') // 08:30 Riyadh
    const result = evaluateBase(date, defaultRules, 'normal')
    expect(result.status).toBe('caution')
    expect(result.hits.some((hit) => hit.ruleId === 'friday-morning')).toBe(true)
  })

  it('upgrades soft rules to hard in strict mode', () => {
    const date = new Date('2026-12-04T05:30:00Z') // 08:30 Riyadh
    const result = evaluateBase(date, defaultRules, 'strict')
    expect(result.status).toBe('blocked')
  })

  it('cautions during a daily prayer window', () => {
    const date = new Date('2026-12-03T08:50:00Z') // 11:50 Riyadh, Dhuhr window
    const normal = evaluateBase(date, defaultRules, 'normal')
    expect(normal.status).toBe('caution')
    expect(normal.hits.some((hit) => hit.ruleId === 'prayer')).toBe(true)

    const strict = evaluateBase(date, defaultRules, 'strict')
    expect(strict.status).toBe('blocked')
  })

  it('returns a next safe window after Jummah', () => {
    const date = new Date('2026-12-04T08:45:00Z') // 11:45 Riyadh
    const result = evaluateAt(date, defaultRules, 'normal')
    expect(result.status).toBe('blocked')
    expect(result.nextSafeAt).toBeDefined()
    expect(formatRiyadh(result.nextSafeAt!, 'HH:mm')).toBe('13:00')
  })

  it('computes a non-Ramadan Hijri month for December 2026', () => {
    expect(getHijriMonth(new Date('2026-12-03T12:00:00Z'))).not.toBe(9)
  })
})
