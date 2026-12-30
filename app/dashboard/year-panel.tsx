'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { buttonClasses } from '@/components/Button/Button'
import { groupByMonth } from '@/components/MonthWindow/months'
import WindowArcade from '@/components/WindowArcade/WindowArcade'
import { readingStatus, toPlanDates } from './plan-dates'
import { useLocalToday } from './use-local-today'
import type { CalendarDay } from './types'

interface YearPanelProps {
  title: string
  description?: string | null
  days: CalendarDay[]
  serverToday: string
  /** Plan settings, such as unsubscribing. */
  children?: ReactNode
}

/** The plan as church windows, with a way back in after missed days. */
export function YearPanel({ title, description, days, serverToday, children }: YearPanelProps) {
  const today = useLocalToday(serverToday)
  const months = groupByMonth(toPlanDates(days), today)
  const missed = days.filter((day) => readingStatus(day, today) === 'missed')
  const month = months.find(({ isCurrent }) => isCurrent)
  // This month first: catching up on the whole year at once is discouraging.
  const firstMissed = missed.find((day) => day.date_assigned?.startsWith(today.slice(0, 7))) ?? missed[0]

  return (
    <section aria-labelledby="year-title" className="rounded-panel bg-surface p-6 sm:p-10">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <h2 id="year-title" className="text-3xl font-bold tracking-tight">
            {title}
          </h2>
          {description && <p className="mt-1 text-ink-muted">{description}</p>}
          {month && (
            <p className="mt-1 text-ink-muted">
              {month.name}: {month.readCount} read, {month.missedCount} to catch up
            </p>
          )}
        </div>
        {firstMissed && (
          <Link href={`/dashboard/day/${firstMissed.id}`} className={buttonClasses('secondary')}>
            Catch up on {firstMissed.scripture_reference}
          </Link>
        )}
      </div>
      <WindowArcade months={months} today={today} />
      {children && <div className="mt-6">{children}</div>}
    </section>
  )
}
