import Link from 'next/link';
import { Check } from 'lucide-react';

export type ReadingStatus = 'read' | 'today' | 'missed' | 'upcoming';

interface ReadingRowProps {
  day: number;
  reference: string;
  href: string;
  status: ReadingStatus;
}

const STATUS: Record<ReadingStatus, { label: string; className: string }> = {
  read: { label: 'Read', className: 'text-success' },
  today: { label: 'Today', className: 'font-semibold text-accent' },
  missed: { label: 'Not read', className: 'text-ink-muted' },
  upcoming: { label: '', className: '' },
};

/** One day in a plan. Replaces the card-per-day list; stack inside a `divide-y divide-rule` list. */
const ReadingRow = ({ day, reference, href, status }: ReadingRowProps) => (
  <Link
    href={href}
    className="grid min-h-14 grid-cols-[2.5rem_1fr] content-center items-center gap-x-3 px-2 sm:min-h-12 sm:grid-cols-[2.5rem_1fr_auto] hover:bg-accent-wash focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
  >
    <span className="text-sm text-ink-muted tabular-nums">
      <span className="sr-only">Day </span>
      {day}
    </span>
    <span className={status === 'today' ? 'font-semibold' : ''}>{reference}</span>
    <span className={`col-start-2 inline-flex items-center gap-1 text-sm empty:hidden sm:col-start-auto ${STATUS[status].className}`}>
      {status === 'read' && <Check aria-hidden="true" className="h-4 w-4" />}
      {STATUS[status].label}
    </span>
  </Link>
);

export default ReadingRow;
