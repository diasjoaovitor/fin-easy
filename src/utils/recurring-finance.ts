import type { IRRuleOptions } from '@rschedule/core/rules/ICAL_RULES'
import dayjs from 'dayjs'

import { Rule } from '@/config/rschedule'
import type { TFinanceModel, TFrequencyType } from '@/models'
import type { TCreateData } from '@/types'

export const transformToRecurringFinance = (
  finance: TCreateData<TFinanceModel>
): TCreateData<TFinanceModel>[] => {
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
