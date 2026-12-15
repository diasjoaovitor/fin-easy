import type { IRRuleOptions } from '@rschedule/core/rules/ICAL_RULES'
import dayjs from 'dayjs'

import { expenseCategories, incomeCategories } from '@/constants/categories'
import { Rule } from '@/infra/rschedule'
import type { TCreateData } from '@/types/generics'
import { getYearRange } from '@/utils/datetime'

import type {
  TCategorySummary,
  TFinance,
  TFinanceType,
  TFrequencyType,
  TWalletData
} from './types'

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

export const filterByType = (
  finances: TFinance[],
  type: TFinanceType
): TFinance[] => finances.filter((finance) => finance.type === type)

export const getTotal = (finances: TFinance[]): number =>
  finances.reduce((sum, { value }) => sum + value, 0)

export const getCategoryIcon = (category: string): string | undefined =>
  [...expenseCategories, ...incomeCategories].find(
    ({ label }) => label === category
  )?.icon

export const getCategorySummary = (
  finances: TFinance[]
): TCategorySummary[] => {
  const totals = new Map<string, number>()
  for (const { category, value } of finances) {
    totals.set(category, (totals.get(category) ?? 0) + value)
  }

  const total = getTotal(finances)

  return (
    [...totals]
      .map(([category, categoryTotal]) => ({
        category,
        total: categoryTotal,
        percentage: Math.round((categoryTotal / total) * 100)
      }))
      // eslint-disable-next-line unicorn/no-array-sort -- sorts the array `map` just created; `toSorted` needs ES2023 in `lib` (tsconfig.app.json)
      .sort(
        (first, second) =>
          second.total - first.total ||
          first.category.localeCompare(second.category)
      )
  )
}
