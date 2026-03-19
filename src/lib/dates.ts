import Holidays from 'date-holidays'
import { addMonths, eachDayOfInterval, endOfMonth, format, parse, startOfMonth } from 'date-fns'

const twHolidays = new Holidays('TW')

export type BlockedReason = 'weekend' | 'holiday'

export type BlockedInfo =
  | { blocked: false }
  | { blocked: true; reason: BlockedReason; label: string }

export function monthKeyOf(date: Date): string {
  return format(date, 'yyyy-MM')
}

export function isoDateOf(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

export function getNextMonthTarget(baseDate = new Date()): {
  monthKey: string
  year: number
  month: number // 1-12
  start: Date
  end: Date
} {
  const d = addMonths(baseDate, 1)
  const start = startOfMonth(d)
  const end = endOfMonth(d)
  return {
    monthKey: monthKeyOf(d),
    year: Number(format(d, 'yyyy')),
    month: Number(format(d, 'M')),
    start,
    end,
  }
}

export function monthKeyToDate(monthKey: string): Date {
  // monthKey: YYYY-MM
  return parse(`${monthKey}-01`, 'yyyy-MM-dd', new Date())
}

export function isNextMonth(date: Date, baseDate = new Date()): boolean {
  return monthKeyOf(date) === monthKeyOf(addMonths(baseDate, 1))
}

export function getBlockedInfo(date: Date): BlockedInfo {
  const day = date.getDay() // 0 Sun .. 6 Sat
  if (day === 0 || day === 6) {
    return { blocked: true, reason: 'weekend', label: day === 0 ? '週日' : '週六' }
  }

  const holiday = twHolidays.isHoliday(date)
  if (holiday && holiday.length > 0) {
    const name = holiday[0]?.name
    const label = typeof name === 'string' && name.trim().length > 0 ? name : '國定假日'
    return { blocked: true, reason: 'holiday', label }
  }

  return { blocked: false }
}

export type DayInfo = {
  date: Date
  iso: string
  blocked: BlockedInfo
}

export function getDaysOfMonth(targetMonthDate: Date): DayInfo[] {
  const start = startOfMonth(targetMonthDate)
  const end = endOfMonth(targetMonthDate)
  return eachDayOfInterval({ start, end }).map((d) => ({
    date: d,
    iso: isoDateOf(d),
    blocked: getBlockedInfo(d),
  }))
}

