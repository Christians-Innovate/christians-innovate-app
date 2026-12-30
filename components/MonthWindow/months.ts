export interface PlanDate {
  /** Calendar date as YYYY-MM-DD, matching `date_assigned`. */
  date: string;
  isRead: boolean;
}

export interface PlanMonth {
  /** YYYY-MM */
  key: string;
  name: string;
  days: PlanDate[];
  readCount: number;
  /** Unread days before today. Today itself is never counted as missed. */
  missedCount: number;
  isCurrent: boolean;
}

const monthName = new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' });

/** Groups a plan of any length by calendar month, in date order. */
export function groupByMonth(days: PlanDate[], today: string): PlanMonth[] {
  const months = new Map<string, PlanDate[]>();
  for (const day of [...days].sort((a, b) => a.date.localeCompare(b.date))) {
    const key = day.date.slice(0, 7);
    months.set(key, [...(months.get(key) ?? []), day]);
  }

  return Array.from(months, ([key, monthDays]) => ({
    key,
    name: monthName.format(new Date(`${key}-01T00:00:00Z`)),
    days: monthDays,
    readCount: monthDays.filter((day) => day.isRead).length,
    missedCount: monthDays.filter((day) => !day.isRead && day.date < today).length,
    isCurrent: key === today.slice(0, 7),
  }));
}
