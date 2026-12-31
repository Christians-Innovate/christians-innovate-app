'use client'

import { useOptimistic, useTransition } from 'react'
import Link from 'next/link'
import { Check } from 'lucide-react'
import MonthWindow from '@/components/MonthWindow/MonthWindow'
import { groupByMonth } from '@/components/MonthWindow/months'
import WeekStrip from '@/components/WeekStrip/WeekStrip'
import { toggleProgress } from './actions'
import { OpeningVerse } from './opening-verse'
import { findCurrentReading, isRead, toPlanDates, weekAround } from './plan-dates'
import { useLocalToday } from './use-local-today'
import type { CalendarDay } from './types'

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

interface TodayHeroProps {
  days: CalendarDay[]
  /** YYYY-MM-DD, used until the member's own clock is known. */
  serverToday: string
}

export function TodayHero({ days: savedDays, serverToday }: TodayHeroProps) {
  const today = useLocalToday(serverToday)
  const [, startTransition] = useTransition()
  const [days, setRead] = useOptimistic(savedDays, (current, change: { id: string; read: boolean }) =>
    current.map((day) => (day.id === change.id ? { ...day, user_progress: [{ is_completed: change.read }] } : day)),
  )

  const reading = findCurrentReading(days, today)
  const months = groupByMonth(toPlanDates(days), today)
  const month = months.find((item) => item.key === (reading?.date_assigned ?? today).slice(0, 7))
  const [first, ...others] = reading?.scripture_reference.split(',').map((part) => part.trim()) ?? []
  const done = reading ? isRead(reading) : false

  const handleToggle = () => {
    if (!reading) return
    const formData = new FormData()
    formData.set('day_id', reading.id)
    formData.set('current_status', String(done))
    startTransition(async () => {
      setRead({ id: reading.id, read: !done })
      await toggleProgress(formData)
    })
  }

  let status = 'Next to read'
  if (reading?.date_assigned === today) status = done ? "Today's reading is done" : "Today's reading"

  return (
    <>
      <section aria-labelledby="day-title" className="rounded-panel bg-accent p-4 text-white sm:p-10">
        <WeekStrip days={weekAround(days, today)} today={today} />
        <div
          className={`mt-8 grid items-center gap-10 pb-4 sm:mt-12 sm:pb-0 lg:pr-14 ${
            month ? 'md:grid-cols-[minmax(0,1fr)_18rem]' : ''
          }`}
        >
          {reading ? (
            <div className="min-w-0">
              <p aria-live="polite" className="text-lg sm:text-xl">
                {status}
              </p>
              <h1
                id="day-title"
                className={`mt-2 font-title font-extrabold tracking-tighter text-balance break-words ${
                  first.length > 11 ? 'text-5xl sm:text-6xl' : 'text-6xl sm:text-8xl'
                }`}
              >
                Read
                <br />
                {first}
              </h1>
              {others.length > 0 && <p className="mt-4 text-lg sm:text-xl">and {others.join(', ')}</p>}
              <div className="mt-8 flex flex-wrap gap-2">
                <Link
                  href={`/dashboard/day/${reading.id}`}
                  className={`inline-flex min-h-12 items-center rounded-control bg-white px-6 font-semibold text-accent hover:bg-accent-wash ${focus}`}
                >
                  Open the reading
                </Link>
                <button
                  type="button"
                  aria-pressed={done}
                  onClick={handleToggle}
                  className={`inline-flex min-h-12 items-center gap-2 rounded-control px-4 font-semibold underline-offset-4 hover:underline ${focus}`}
                >
                  {done && <Check aria-hidden="true" className="h-5 w-5" />}
                  {done ? 'Read' : 'Mark as read'}
                </button>
              </div>
            </div>
          ) : (
            <div>
              <h1 id="day-title" className="font-title text-5xl font-extrabold tracking-tighter sm:text-7xl">
                {days.length > 0 ? 'You finished the plan' : 'No readings yet'}
              </h1>
              <p className="mt-4 text-lg sm:text-xl">
                {days.length > 0 ? 'Every reading is marked as read.' : 'This plan has no readings. Check back soon.'}
              </p>
            </div>
          )}
          {month && (
            <div className="mx-auto w-full max-w-60 md:max-w-none">
              <MonthWindow month={month} today={today} className="w-full" />
              <p className="mt-3 text-center font-semibold">
                {month.name}: {month.readCount} read
              </p>
            </div>
          )}
        </div>
      </section>
      {reading && <OpeningVerse key={first} reference={first} />}
    </>
  )
}
