import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import LocalTime from './LocalTime';

const format = () => '9:00 PM';

it('leaves the time blank on the server and shows it in the browser', () => {
  const time = <LocalTime date="2026-01-01T02:00:00Z" format={format} />;
  expect(renderToString(time)).not.toContain('9:00');
  render(time);
  expect(screen.getByText('9:00 PM')).toHaveAttribute('datetime', '2026-01-01T02:00:00Z');
});
