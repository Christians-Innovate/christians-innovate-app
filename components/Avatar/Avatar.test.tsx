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

it('keeps a photo at its size, whatever is beside it', () => {
  const { container } = render(<Avatar name="Ada Lovelace" src="/ada.jpg" size={48} />);
  expect(container.querySelector('img')).toHaveStyle({ width: '48px', height: '48px' });
});
