import { findCurrentReading, readingStatus, weekAround } from './plan-dates'
import type { CalendarDay } from './types'

const day = (date: string | null, read = false, id = date ?? 'undated'): CalendarDay => ({
  id,
  day_number: 1,
  date_assigned: date,
  scripture_reference: 'John 14',
  user_progress: read ? [{ is_completed: true }] : [],
})

it('names the status of a reading relative to today', () => {
  const today = '2026-09-23'
  expect(readingStatus(day('2026-09-22'), today)).toBe('missed')
  expect(readingStatus(day('2026-09-23'), today)).toBe('today')
  expect(readingStatus(day('2026-09-23', true), today)).toBe('read')
  expect(readingStatus(day('2026-09-24'), today)).toBe('upcoming')
  expect(readingStatus(day(null), today)).toBe('upcoming')
})

it('prefers the reading assigned today, then the first unread', () => {
  const days = [day('2026-09-21', true), day('2026-09-22'), day('2026-09-23')]
  expect(findCurrentReading(days, '2026-09-23')?.id).toBe('2026-09-23')
  expect(findCurrentReading(days, '2027-01-05')?.id).toBe('2026-09-22')
  expect(findCurrentReading([day('2026-09-21', true)], '2027-01-05')).toBeNull()
})

it('builds a Sunday to Saturday week, even across a new year', () => {
  const week = weekAround([day('2026-12-31', true)], '2027-01-01')
  expect(week.map(({ date }) => date)).toEqual([
    '2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02',
  ])
  expect(week[4]).toMatchObject({ href: '/dashboard/day/2026-12-31', status: 'read' })
  expect(week[5].href).toBeUndefined()
})
