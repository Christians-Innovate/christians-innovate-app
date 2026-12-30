import { render } from '@testing-library/react';
import Avatar from './Avatar';

it.each([
  ['Ada Lovelace', 'AL'],
  ['  ada   king lovelace ', 'AK'],
  ['Ada', 'A'],
  ['', ''],
])('shows initials for "%s"', (name, initials) => {
  const { container } = render(<Avatar name={name} />);
  expect(container.textContent).toBe(initials);
});
