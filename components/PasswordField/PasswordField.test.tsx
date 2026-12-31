import { fireEvent, render, screen } from '@testing-library/react';
import PasswordField from './PasswordField';

it('shows and hides what you typed', () => {
  render(<PasswordField label="Password" name="password" autoComplete="current-password" />);
  expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
  fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
  expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text');
  expect(screen.getByRole('button', { name: 'Hide password' })).toBeInTheDocument();
});

it('ticks off each rule as it is met', () => {
  render(<PasswordField label="New password" autoComplete="new-password" showRules value="abc1" onChange={() => {}} />);
  const met = screen.getAllByRole('listitem').filter((item) => item.textContent?.endsWith('done'));
  expect(met.map((item) => item.textContent)).toEqual(['One lowercase letter (a-z), done', 'One number (0-9), done']);
});
