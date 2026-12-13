import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
dayjs.extend(utc)

export * from '@rschedule/core'
export * from '@rschedule/core/generators'
export * from '@rschedule/dayjs-date-adapter'
export * from '@rschedule/dayjs-date-adapter/setup'
