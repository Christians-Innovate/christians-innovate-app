import type { PlanMonth } from '@/components/MonthWindow/months'
import MonthWindow from '@/components/MonthWindow/MonthWindow'

/** The whole year as twelve church windows. */
export default function WindowArcade({ months, today }: { months: PlanMonth[]; today: string }) {
  return (
    <ul className="grid grid-cols-4 gap-x-4 gap-y-6 sm:grid-cols-6 lg:grid-cols-12">
      {months.map((month) => (
        <li key={month.key} className="text-center text-sm">
          <MonthWindow month={month} today={today} isSmall className="w-full" />
          <p className={`mt-2 ${month.isCurrent ? 'font-bold' : ''}`}>
            <span aria-hidden="true">{month.name.slice(0, 3)}</span>
            <span className="sr-only">
              {month.name}, {month.readCount} days read
            </span>
          </p>
        </li>
      ))}
    </ul>
  )
}
