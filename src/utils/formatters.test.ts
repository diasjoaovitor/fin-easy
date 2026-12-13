import { describe, expect, it } from 'vitest'

import {
  formatCurrency,
  formatCurrencyMask,
  formatCurrencyToNumber
} from './formatters'

describe('formatCurrency', () => {
  it('formats a value in Brazilian reais', () => {
    expect(formatCurrency(1234.56)).toBe('R$\u{A0}1.234,56')
  })

  it('formats a negative value', () => {
    expect(formatCurrency(-10)).toBe('-R$\u{A0}10,00')
  })
})

describe('formatCurrencyMask', () => {
  it('reads the digits as cents', () => {
    expect(formatCurrencyMask(123_456)).toBe('1.234,56')
  })

  it('ignores the decimal point of the value', () => {
    expect(formatCurrencyMask(12.3)).toBe('1,23')
  })

  it('returns zero when the value is zero', () => {
    expect(formatCurrencyMask(0)).toBe('0,00')
  })

  it('returns zero when the value has no digits', () => {
    expect(formatCurrencyMask(Infinity)).toBe('0,00')
  })
})

describe('formatCurrencyToNumber', () => {
  it('returns the digits of a masked value as a number of cents', () => {
    expect(formatCurrencyToNumber('R$ 1.234,56')).toBe(123_456)
  })

  it('returns zero when the value has no digits', () => {
    expect(formatCurrencyToNumber('')).toBe(0)
  })
})
