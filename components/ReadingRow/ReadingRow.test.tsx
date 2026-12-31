import { render, screen } from '@testing-library/react';
import ReadingRow from './ReadingRow';

describe('ReadingRow', () => {
  it.each([
    ['read', 'Read'],
    ['today', 'Today'],
    ['missed', 'Not read'],
  ] as const)('says %s in words', (status, label) => {
    render(<ReadingRow day={42} reference="John 15" href="/dashboard/day/42" status={status} />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/dashboard/day/42');
    expect(link).toHaveTextContent(`Day 42John 15${label}`);
  });
});
