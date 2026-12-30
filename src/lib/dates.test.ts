import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { daysUntil, formatDay, toDateInputValue, today } from '@/lib/dates'

afterAll(() => {
  vi.unstubAllEnvs()
})

describe.each(['America/Chicago', 'UTC', 'Asia/Tokyo'])('calendar days in %s', (timeZone) => {
  beforeAll(() => {
    vi.stubEnv('TZ', timeZone)
  })

  it('runs in that time zone', () => {
    expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(timeZone)
  })

  it('shows the day that was saved, from a number or from text', () => {
    expect(formatDay(Date.UTC(2024, 11, 8))).toBe('12/8/2024')
    expect(formatDay('2027-03-30')).toBe('3/30/2027')
  })

  it('names the right month on the first of the month', () => {
    expect(formatDay('2024-12-01', { month: 'long', year: 'numeric' })).toBe('December 2024')
  })

  it('gives the date box the day that was saved', () => {
    expect(toDateInputValue(Date.UTC(2024, 11, 8))).toBe('2024-12-08')
  })

  it("uses the visitor's own calendar for today, late in the evening too", () => {
    const lateEvening = new Date(2026, 11, 30, 23, 30)
    expect(toDateInputValue(today(lateEvening))).toBe('2026-12-30')
  })

  it('counts whole days to a deadline at any hour', () => {
    for (const hour of [0, 12, 23]) {
      const now = new Date(2026, 11, 30, hour)
      expect(daysUntil('2026-12-29', now)).toBe(-1)
      expect(daysUntil('2026-12-30', now)).toBe(0)
      expect(daysUntil('2026-12-31', now)).toBe(1)
    }
  })
})
