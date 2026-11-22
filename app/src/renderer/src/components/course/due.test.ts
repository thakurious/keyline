import { describe, expect, it } from 'vitest'
import { calendarDaysUntil, whenDue } from './due'

describe('whenDue', () => {
  const now = new Date(2026, 10, 19, 21, 30)
  it('counts calendar days, not 24-hour spans', () => {
    // Two hours later is still today; the next morning is tomorrow even though it is under a day away.
    expect(whenDue(new Date(2026, 10, 19, 23, 30).toISOString(), now)).toBe('later today')
    expect(whenDue(new Date(2026, 10, 20, 7, 0).toISOString(), now)).toBe('tomorrow')
    expect(calendarDaysUntil(new Date(2026, 10, 20, 7, 0).toISOString(), now)).toBe(1)
  })
  it('says days, then weeks', () => {
    expect(whenDue(new Date(2026, 10, 24, 9, 0).toISOString(), now)).toBe('in 5 days')
    expect(whenDue(new Date(2026, 11, 20, 9, 0).toISOString(), now)).toBe('in 4 weeks')
  })
})
