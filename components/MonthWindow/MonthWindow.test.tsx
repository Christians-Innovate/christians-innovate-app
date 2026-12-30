import { render } from '@testing-library/react';
import { groupByMonth } from './months';
import MonthWindow from './MonthWindow';

const day = (date: string, isRead = false) => ({ date, isRead });

describe('groupByMonth', () => {
  it('counts missed days before today, but not today or later', () => {
    const [month] = groupByMonth(
      [day('2026-09-01', true), day('2026-09-02'), day('2026-09-03'), day('2026-09-04')],
      '2026-09-03'
    );
    expect(month).toMatchObject({ name: 'September', readCount: 1, missedCount: 1, isCurrent: true });
  });

  it('orders months by date, including plans that cross a new year', () => {
    const months = groupByMonth([day('2027-01-01'), day('2026-12-31'), day('2026-02-28')], '2026-12-31');
    expect(months.map((month) => month.key)).toEqual(['2026-02', '2026-12', '2027-01']);
  });
});

describe('MonthWindow', () => {
  it.each([1, 2, 5, 6, 7, 28, 31])('draws one pane for each of %i readings', (count) => {
    const days = Array.from({ length: count }, (_, i) => day(`2026-01-${String(i + 1).padStart(2, '0')}`));
    const { container } = render(<MonthWindow month={groupByMonth(days, '2026-01-01')[0]} today="2026-01-01" />);
    expect(container.querySelectorAll('polygon')).toHaveLength(count);
  });
});
