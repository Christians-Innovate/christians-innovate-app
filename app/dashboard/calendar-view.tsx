'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { buttonClasses } from '@/components/Button/Button'
import { isRead, readingStatus } from './plan-dates'
import { useLocalToday } from './use-local-today'
import type { CalendarDay } from './types'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

const STATUS_LABEL = { read: ', read', today: ', not read yet', missed: ', not read', upcoming: '' }

interface CalendarViewProps {
  allDays: CalendarDay[]
  /** YYYY-MM-DD */
  serverToday: string
}

/**
 * Find today's date if it falls within the plan range,
 * otherwise default to the first day in the plan.
 */
function getInitialMonth(allDays: CalendarDay[], todayStr: string): { year: number; month: number } {
  const [thisYear, thisMonth] = todayStr.split('-').map(Number)
  const months = new Set<string>()
  let firstDate: string | null = null
  for (const d of allDays) {
    const dt = d.date_assigned
    if (dt) {
      if (!firstDate || dt < firstDate) firstDate = dt
      months.add(dt.substring(0, 7))
    }
  }

  const todayMonth = todayStr.substring(0, 7)
  if (months.has(todayMonth)) {
    return { year: thisYear, month: thisMonth }
  }

  if (firstDate) {
    const [y, m] = firstDate.split('-').map(Number)
    return { year: y, month: m }
  }

  return { year: thisYear, month: thisMonth }
}

export function CalendarView({ allDays, serverToday }: CalendarViewProps) {
  const todayStr = useLocalToday(serverToday)
  const initial = getInitialMonth(allDays, serverToday)
  const [year, setYear] = useState(initial.year)
  const [month, setMonth] = useState(initial.month)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  // Pre-compute a full date->day lookup once from allDays
  const dayMap = useMemo(() => {
    const map = new Map<string, CalendarDay>()
    for (const d of allDays) {
      if (d.date_assigned) {
        map.set(d.date_assigned, d)
      }
    }
    return map
  }, [allDays])

  // Lookup by id for the selected detail bar
  const dayById = useMemo(() => {
    const map = new Map<string, CalendarDay>()
    for (const d of allDays) map.set(d.id, d)
    return map
  }, [allDays])

  const selectedDay = selectedId ? dayById.get(selectedId) ?? null : null

  const goToPrevMonth = () => {
    setSelectedId(null)
    setMonth((m) => {
      if (m === 1) { setYear((y) => y - 1); return 12 }
      return m - 1
    })
  }

  const goToNextMonth = () => {
    setSelectedId(null)
    setMonth((m) => {
      if (m === 12) { setYear((y) => y + 1); return 1 }
      return m + 1
    })
  }

  // Calendar grid layout
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay()
  const daysInMonth = new Date(year, month, 0).getDate()

  type Cell = { date: number; dateStr: string } | null
  const cells: Cell[] = [
    ...Array.from({ length: firstDayOfWeek }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => {
      const d = i + 1
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      return { date: d, dateStr }
    }),
  ]

  const monthReadingsCount = cells.filter((c) => c && dayMap.has(c.dateStr)).length

  const handleCellClick = (planDay: CalendarDay | undefined) => {
    if (!planDay) return
    setSelectedId((prev) => (prev === planDay.id ? null : planDay.id))
  }

  const navButton =
    'flex h-11 w-11 items-center justify-center rounded-control hover:bg-accent-wash focus-visible:outline-2 focus-visible:outline-accent'

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <button type="button" onClick={goToPrevMonth} className={navButton} aria-label="Previous month">
          <ChevronLeft aria-hidden="true" className="h-5 w-5" />
        </button>
        <h3 aria-live="polite" className="text-xl font-bold">
          {MONTH_NAMES[month - 1]} {year}
        </h3>
        <button type="button" onClick={goToNextMonth} className={navButton} aria-label="Next month">
          <ChevronRight aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {WEEKDAYS.map((day) => (
          <div key={day} className="pb-1 text-center text-sm text-ink-muted">
            {day}
          </div>
        ))}
        {cells.map((cell, idx) => {
          if (!cell) return <div key={`empty-${idx}`} />

          const planDay = dayMap.get(cell.dateStr)
          const isToday = cell.dateStr === todayStr
          const box = 'flex h-14 flex-col items-center justify-center rounded-control sm:h-16'
          const number = <span className="text-lg leading-6 font-semibold tabular-nums">{cell.date}</span>

          if (!planDay) {
            return (
              <div key={cell.dateStr} className={`${box} text-ink-muted ${isToday ? 'border-2 border-accent' : ''}`}>
                {number}
              </div>
            )
          }

          const status = readingStatus(planDay, todayStr)
          const isSelected = planDay.id === selectedId
          let color = 'bg-page hover:bg-accent-wash'
          if (status === 'read') color = 'bg-accent text-white hover:bg-accent-hover'

          return (
            <button
              key={cell.dateStr}
              type="button"
              onClick={() => handleCellClick(planDay)}
              aria-label={`${MONTH_NAMES[month - 1]} ${cell.date}: Day ${planDay.day_number}, ${planDay.scripture_reference}${STATUS_LABEL[status]}`}
              aria-current={isToday ? 'date' : undefined}
              aria-pressed={isSelected}
              className={`${box} ${color} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                isToday ? 'border-2 border-accent' : ''
              } ${isSelected ? 'ring-2 ring-ink ring-offset-2' : ''}`}
            >
              {number}
              <span className="flex h-4 items-center">
                {status === 'read' && <Check aria-hidden="true" className="h-4 w-4" />}
              </span>
            </button>
          )
        })}
      </div>

      {selectedDay ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-control bg-accent-wash p-4">
          <div className="min-w-0">
            <p className="text-lg font-semibold">{selectedDay.scripture_reference}</p>
            <p className="text-ink-muted">
              Day {selectedDay.day_number}
              {isRead(selectedDay) ? ', read' : ''}
            </p>
          </div>
          <Link href={`/dashboard/day/${selectedDay.id}`} className={buttonClasses()}>
            Open the reading
          </Link>
        </div>
      ) : (
        <p className="mt-4 text-ink-muted">
          {monthReadingsCount === 0
            ? `No readings in ${MONTH_NAMES[month - 1]}. Try another month.`
            : 'Days you have read are blue with a check. Choose a day to see its reading.'}
        </p>
      )}
    </div>
  )
}
