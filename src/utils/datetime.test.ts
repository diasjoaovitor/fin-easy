import { describe, expect, it } from 'vitest'

import { months } from '@/constants/months'

import { getPeriod } from './datetime'

describe('getPeriod', () => {
  it('returns the period of a month and year', () => {
    expect(getPeriod({ year: 2025, month: 'Março', months })).toBe('2025-03')
  })

  it('returns the period of the last month of the year', () => {
    expect(getPeriod({ year: 2024, month: 'Dezembro', months })).toBe('2024-12')
  })
})
