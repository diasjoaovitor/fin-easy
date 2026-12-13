import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'

dayjs.extend(utc)

export const getTimestamp = (): string =>
  dayjs().utc().format('YYYY-MM-DDTHH:mm:ss')

export const getPeriod = ({
  year,
  month,
  months
}: {
  year: number
  month: string
  months: string[]
}): string => {
  return dayjs(`${year}-${months.indexOf(month) + 1}-01`).format('YYYY-MM')
}

export const getCurrentDate = (): string => dayjs().utc().format('YYYY-MM-DD')

export const getCurrentYear = (): number => Number(dayjs().utc().format('YYYY'))

export const getCurrentMonth = (): number => Number(dayjs().utc().format('MM'))

export const getCurrentPeriod = (): string => dayjs().utc().format('YYYY-MM')
