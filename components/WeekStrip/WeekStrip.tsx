import Link from 'next/link';
import { Check } from 'lucide-react';
import type { ReadingStatus } from '../ReadingRow/ReadingRow';

export interface WeekDay {
  /** YYYY-MM-DD */
  date: string;
  /** Leave out both when the plan has nothing on this day. */
  href?: string;
  status?: ReadingStatus;
}

const STATUS_LABEL: Record<ReadingStatus, string> = {
  read: 'Read',
  today: '',
  missed: 'Not read',
  upcoming: '',
};
const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' });

interface WeekStripProps {
  days: WeekDay[];
  /** YYYY-MM-DD */
  today: string;
}

/** The seven days of this week. Sits on the blue panel. */
const WeekStrip = ({ days, today }: WeekStripProps) => (
  <ol aria-label="This week" className="grid grid-cols-7 gap-1 sm:gap-2">
    {days.map(({ date, href, status }) => {
      const isToday = date === today;
      const className = `flex min-h-16 flex-col items-center rounded-control py-2 sm:flex-row sm:justify-between sm:px-4 sm:py-3 ${
        isToday ? 'bg-white text-ink' : 'bg-accent-hover text-white'
      }`;
      const content = (
        <>
          <span className="flex flex-col items-center sm:items-start">
            <span className="text-sm">{weekday.format(new Date(`${date}T00:00:00Z`))}</span>
            <span className="text-xl font-bold tabular-nums sm:text-2xl">{Number(date.slice(8))}</span>
          </span>
          <span className="flex h-5 items-center">
            {status === 'read' && <Check aria-hidden="true" className="h-5 w-5" />}
            {status && <span className="sr-only">{STATUS_LABEL[status]}</span>}
          </span>
        </>
      );
      return (
        <li key={date} aria-current={isToday ? 'date' : undefined}>
          {href ? (
            <Link
              href={href}
              className={`${className} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                isToday ? 'hover:bg-accent-wash' : 'hover:bg-ink'
              }`}
            >
              {content}
            </Link>
          ) : (
            <span className={className}>{content}</span>
          )}
        </li>
      );
    })}
  </ol>
);

export default WeekStrip;
