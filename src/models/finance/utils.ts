import type { IRRuleOptions } from '@rschedule/core/rules/ICAL_RULES'
import dayjs from 'dayjs'

import { Rule } from '@/infra/rschedule'
import type { TCreateData } from '@/types/generics'
import { getYearRange } from '@/utils/datetime'

import type { TFinance, TFrequencyType, TWalletData } from './types'

export const transformToRecurringFinance = (
  finance: TCreateData<TFinance>
): TCreateData<TFinance>[] => {
  const { frequency: recurringType, numberOfRepeats, date } = finance

  const rule = new Rule({
    frequency: recurringType,
    start: dayjs(date)
  } as IRRuleOptions & { frequency: TFrequencyType })

  // `occurrences()` returns rschedule's own iterator, which has no `map()`
  const occurrences = rule.occurrences({ take: numberOfRepeats }).toArray()
  const finances = occurrences.map((date, index) => ({
    ...finance,
    date: dayjs(date.toISOString()).format('YYYY-MM-DD'),
    numberOfRepeat: finance.numberOfRepeat + index
  }))

  return finances
}

export const getWallet = (finances: TFinance[]): TWalletData => {
  let incomes = 0
  let expenses = 0

  for (const finance of finances) {
    if (finance.type === '-') {
      expenses += finance.value
      continue
    }
    incomes += finance.value
  }

  const balance = incomes - expenses

  return {
    incomes,
    expenses,
    balance
  }
}

export const addYears = (years: number[], finances: TFinance[]): number[] =>
  getYearRange([...years, ...finances.map(({ date }) => dayjs(date).year())])
