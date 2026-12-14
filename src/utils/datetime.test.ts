import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { months } from '@/constants/months'

import { getPeriod, getYearRange } from './datetime'

describe('getPeriod', () => {
  it('returns the period of a month and year', () => {
    expect(getPeriod({ year: 2025, month: 'Março', months })).toBe('2025-03')
  })

  it('returns the period of the last month of the year', () => {
    expect(getPeriod({ year: 2024, month: 'Dezembro', months })).toBe('2024-12')
  })
})

describe('getYearRange', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date('2026-06-15T12:00:00Z') })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns every year from the first to the last', () => {
    expect(getYearRange([2023, 2026, 2025])).toEqual([2023, 2024, 2025, 2026])
  })

  it('includes the current year', () => {
    expect(getYearRange([2028])).toEqual([2026, 2027, 2028])
  })

  it('returns only the current year when there is no year', () => {
    expect(getYearRange([])).toEqual([2026])
  })
})
