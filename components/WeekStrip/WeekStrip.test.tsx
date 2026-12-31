import { render, screen } from '@testing-library/react';
import WeekStrip from './WeekStrip';

it('links only days with a reading, and says which are read', () => {
  render(
    <WeekStrip
      today="2026-09-22"
      days={[
        { date: '2026-09-21', href: '/dashboard/day/a', status: 'read' },
        { date: '2026-09-22', href: '/dashboard/day/b', status: 'today' },
        { date: '2026-09-23' },
      ]}
    />
  );
  expect(screen.getAllByRole('link')).toHaveLength(2);
  expect(screen.getByRole('link', { name: /Mon.*21.*Read/ })).toHaveAttribute('href', '/dashboard/day/a');
  expect(screen.getAllByRole('listitem')[1]).toHaveAttribute('aria-current', 'date');
});
