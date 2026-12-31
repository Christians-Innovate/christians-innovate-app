import { useId } from 'react'
import type { PlanMonth } from './months'

interface MonthWindowProps {
  month: PlanMonth
  /** YYYY-MM-DD */
  today: string
  /** Thinner detail for the twelve-month arcade. */
  isSmall?: boolean
  className?: string
}

// No red glass: red belongs to the words of Christ.
const GLASS = ['#2446c8', '#ffb524', '#3fa7e8', '#7a2e96', '#f58a2c', '#f08fbd', '#149aa8', '#ffd76a']
const LEAD = '#1b1435'
const ARCH = 'M4 316V122C4 70 46 26 100 4C154 26 196 70 196 122V316Z'
const WIDTH = 200
const TOP = 4
const HEIGHT = 312

/** Panes per row from the bottom up: rows of five, then two narrower rows inside the arch. */
function rowsFor(count: number): number[] {
  const rows = Array.from({ length: Math.floor(Math.max(0, count - 2) / 5) }, () => 5)
  const rest = count - rows.length * 5
  if (rest <= 2) return [...rows, rest]
  return [...rows, Math.ceil(rest / 2), Math.floor(rest / 2)]
}

/** Repeatable variation, so a pane never moves between renders. */
const wobble = (seed: number) => Math.sin(seed * 12.9898) * 0.5

/** A month as a church window. Each reading lights a pane, rising from the bottom. */
export default function MonthWindow({ month, today, isSmall, className }: MonthWindowProps) {
  const clipId = useId()
  const seed = Number(month.key.slice(5)) * 17
  const rows = rowsFor(month.days.length)
  const rowHeight = HEIGHT / rows.length
  // Row edges tilt a little. Both neighbours read the same edge, so panes always meet.
  const edgeY = (row: number, x: number) =>
    TOP + HEIGHT - row * rowHeight + (row % rows.length ? wobble(seed + row) * 22 * (x / WIDTH - 0.5) : 0)

  const panes = rows.flatMap((count, row) => {
    const before = rows.slice(0, row).reduce((sum, size) => sum + size, 0)
    const divider = (column: number, end: number) =>
      column === 0 || column === count
        ? (column / count) * WIDTH
        : (column / count) * WIDTH + (wobble(seed + row * 9 + column * 5 + end * 3) * WIDTH * 0.45) / count
    return Array.from({ length: count }, (_, column) => {
      const corners = [
        [divider(column, 0), row],
        [divider(column + 1, 0), row],
        [divider(column + 1, 1), row + 1],
        [divider(column, 1), row + 1],
      ].map(([x, edge]) => [x, edgeY(edge, x)])
      return { day: month.days[before + column], index: before + column, corners }
    })
  })

  return (
    <svg viewBox="0 0 200 320" aria-hidden="true" className={className}>
      <clipPath id={clipId}>
        <path d={ARCH} />
      </clipPath>
      <g clipPath={`url(#${clipId})`} stroke={LEAD} strokeWidth={isSmall ? 5 : 3.5} strokeLinejoin="round">
        {panes.map(({ day, index, corners }) => {
          const isToday = day.date === today
          const fill = day.isRead ? GLASS[(index * 3 + seed) % GLASS.length] : isToday ? '#ffffff' : '#ece9f5'
          return <polygon key={index} points={corners.map((point) => point.join()).join(' ')} fill={fill} />
        })}
        {!isSmall &&
          panes
            .filter(({ day }) => day.date === today)
            .map(({ day, corners }) => (
              <text
                key={day.date}
                x={corners.reduce((sum, [x]) => sum + x, 0) / 4}
                y={corners.reduce((sum, [, y]) => sum + y, 0) / 4 + 5}
                textAnchor="middle"
                stroke="none"
                fill={day.isRead ? 'none' : LEAD}
                fontSize="15"
                fontWeight="700"
              >
                {Number(day.date.slice(8))}
              </text>
            ))}
      </g>
      <path d={ARCH} fill="none" stroke={LEAD} strokeWidth={isSmall ? 8 : 7} strokeLinejoin="round" />
    </svg>
  )
}
