import { describe, expect, it } from 'vitest'
import {
  diffDays,
  daysUntil,
  endOfDateOnly,
  formatDate,
  formatDateTime,
  formatRemaining,
  formatRelativePhrase,
  isPastDateOnly,
  isTodayDateOnly,
  isWithinDays,
  parseDateOnly,
  parseLocalDateTime,
  startOfDateOnly,
  toDateOnly,
} from './dates'

describe('parseDateOnly', () => {
  it('produces local midnight, not UTC midnight', () => {
    const d = parseDateOnly('2026-12-05')
    expect(d.getFullYear()).toBe(2026)
    expect(d.getMonth()).toBe(11)
    expect(d.getDate()).toBe(5)
    expect(d.getHours()).toBe(0)
    expect(d.getMinutes()).toBe(0)
  })

  it('round-trips through toDateOnly', () => {
    expect(toDateOnly(parseDateOnly('2026-12-05'))).toBe('2026-12-05')
    expect(toDateOnly(parseDateOnly('2026-01-01'))).toBe('2026-01-01')
    expect(toDateOnly(parseDateOnly('2028-02-29'))).toBe('2028-02-29')
  })

  it('rejects malformed input', () => {
    expect(Number.isNaN(parseDateOnly('05-12-2026').getTime())).toBe(true)
    expect(Number.isNaN(parseDateOnly('').getTime())).toBe(true)
    expect(Number.isNaN(parseDateOnly('2026-13-01').getTime())).toBe(true)
    expect(Number.isNaN(parseDateOnly('2026-02-31').getTime())).toBe(true)
    expect(Number.isNaN(parseDateOnly('2026-00-10').getTime())).toBe(true)
  })
})

describe('end of day semantics', () => {
  it('endOfDateOnly lands on the same calendar day', () => {
    const end = endOfDateOnly('2026-12-05')
    expect(end.getDate()).toBe(5)
    expect(end.getHours()).toBe(23)
    expect(end.getMinutes()).toBe(59)
    expect(end.getSeconds()).toBe(59)
  })

  it('start and end of the same day bracket a midnight-now', () => {
    const start = startOfDateOnly('2026-12-05')
    const end = endOfDateOnly('2026-12-05')
    expect(start.getTime()).toBeLessThan(end.getTime())
    expect(start.getDate()).toBe(end.getDate())
  })
})

describe('diffDays and daysUntil', () => {
  const now = new Date(2026, 10, 28, 13, 45) // 28 Nov 2026, local

  it('counts calendar days regardless of clock time', () => {
    expect(diffDays(new Date(2026, 10, 25, 23, 0), new Date(2026, 10, 28, 1, 0))).toBe(-3)
  })

  it('treats a date later today as zero days away', () => {
    expect(daysUntil('2026-11-28', now)).toBe(0)
    expect(daysUntil('2026-11-29', now)).toBe(1)
    expect(daysUntil('2026-11-27', now)).toBe(-1)
  })

  it('reports past and today predicates', () => {
    expect(isPastDateOnly('2026-11-27', now)).toBe(true)
    expect(isPastDateOnly('2026-11-28', now)).toBe(false)
    expect(isTodayDateOnly('2026-11-28', now)).toBe(true)
    expect(isTodayDateOnly('2026-11-29', now)).toBe(false)
  })

  it('bounds a rolling week window', () => {
    expect(isWithinDays('2026-11-28', 7, now)).toBe(true)
    expect(isWithinDays('2026-12-05', 7, now)).toBe(true)
    expect(isWithinDays('2026-12-06', 7, now)).toBe(false)
    expect(isWithinDays('2026-11-27', 7, now)).toBe(false)
  })
})

describe('parseLocalDateTime', () => {
  it('uses local midnight when no time is given', () => {
    const iso = parseLocalDateTime('2026-12-05')
    const d = new Date(iso)
    expect(d.getFullYear()).toBe(2026)
    expect(d.getMonth()).toBe(11)
    expect(d.getDate()).toBe(5)
    expect(d.getHours()).toBe(0)
  })

  it('applies a local wall-clock time', () => {
    const d = new Date(parseLocalDateTime('2026-12-05', '18:30'))
    expect(d.getHours()).toBe(18)
    expect(d.getMinutes()).toBe(30)
    expect(d.getDate()).toBe(5)
  })

  it('ignores an invalid time rather than corrupting the date', () => {
    const d = new Date(parseLocalDateTime('2026-12-05', '99:99'))
    expect(d.getDate()).toBe(5)
    expect(d.getHours()).toBe(0)
  })
})

describe('formatting', () => {
  it('formats a date without drifting', () => {
    expect(formatDate('2026-12-05')).toBe('5 Dec 2026')
    expect(formatDate(null)).toBe('')
  })

  it('formats a date-time', () => {
    const iso = parseLocalDateTime('2026-12-05', '18:30')
    expect(formatDateTime(iso)).toBe('5 Dec 2026, 6:30 PM')
  })

  it('formats a remaining span', () => {
    const twoDays = 2 * 86_400_000 + 14 * 3_600_000 + 22 * 60_000
    expect(formatRemaining(twoDays)).toBe('2d 14h 22m')
    expect(formatRemaining(22 * 60_000 + 5000)).toBe('22m 5s')
    expect(formatRemaining(-1000)).toBe('Passed')
  })

  it('phrases relative dates', () => {
    const now = new Date(2026, 10, 28, 10, 0)
    expect(formatRelativePhrase('2026-12-05', now)).toBe('in 7 days')
    expect(formatRelativePhrase('2026-11-29', now)).toBe('tomorrow')
    expect(formatRelativePhrase('2026-11-28', now)).toBe('today')
    expect(formatRelativePhrase('2026-11-25', now)).toBe('3 days ago')
  })
})
