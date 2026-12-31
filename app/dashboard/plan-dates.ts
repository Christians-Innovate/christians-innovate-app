import type { ReadingStatus } from '@/components/ReadingRow/ReadingRow'
import type { WeekDay } from '@/components/WeekStrip/WeekStrip'
import type { PlanDate } from '@/components/MonthWindow/months'
import type { CalendarDay } from './types'

const DAY_MS = 24 * 60 * 60 * 1000

/** A date as YYYY-MM-DD in the machine's own time zone, matching `date_assigned`. */
export function toDateKey(date: Date): string {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-')
}

export const isRead = (day: Pick<CalendarDay, 'user_progress'>) => day.user_progress?.[0]?.is_completed === true

export function readingStatus(day: Pick<CalendarDay, 'date_assigned' | 'user_progress'>, today: string): ReadingStatus {
  if (isRead(day)) return 'read'
  if (!day.date_assigned || day.date_assigned > today) return 'upcoming'
  return day.date_assigned === today ? 'today' : 'missed'
}

/** Today's reading, or the first unread one when nothing is assigned today. */
export function findCurrentReading(days: CalendarDay[], today: string): CalendarDay | null {
  return days.find((day) => day.date_assigned === today) ?? days.find((day) => !isRead(day)) ?? null
}

/** Sunday to Saturday around today. */
export function weekAround(days: CalendarDay[], today: string): WeekDay[] {
  const todayMs = Date.parse(`${today}T00:00:00Z`)
  const sunday = todayMs - new Date(todayMs).getUTCDay() * DAY_MS
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(sunday + index * DAY_MS).toISOString().slice(0, 10)
    const day = days.find(({ date_assigned }) => date_assigned === date)
    return day ? { date, href: `/dashboard/day/${day.id}`, status: readingStatus(day, today) } : { date }
  })
}

export function toPlanDates(days: CalendarDay[]): PlanDate[] {
  return days.flatMap((day) => (day.date_assigned ? [{ date: day.date_assigned, isRead: isRead(day) }] : []))
}
