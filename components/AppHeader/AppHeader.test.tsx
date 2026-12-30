import { fireEvent, render, screen, within } from '@testing-library/react';
import { usePathname } from 'next/navigation';
import AppHeader from './AppHeader';

jest.mock('next/navigation', () => ({ usePathname: jest.fn() }));

beforeEach(() => jest.mocked(usePathname).mockReturnValue('/dashboard'));

const openPhoneMenu = () => {
  fireEvent.click(screen.getByRole('button', { name: /^Menu/ }));
  return within(document.getElementById('phone-menu')!);
};

it('marks the current section, including on nested pages', () => {
  jest.mocked(usePathname).mockReturnValue('/dashboard/day/42');
  render(<AppHeader />);
  expect(screen.getByRole('link', { name: 'Today' })).toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('link', { name: 'Messages' })).not.toHaveAttribute('aria-current');
});

it('lists every section in the phone menu, without opening sub-menus', () => {
  render(<AppHeader />);
  const menu = openPhoneMenu();
  expect(menu.getAllByRole('link').map((link) => link.textContent)).toEqual([
    'Today',
    'Launch & Prayer',
    'Resources',
    'Directory',
    'Accountability',
    'Messages',
    'Settings',
  ]);
  fireEvent.keyDown(document.body, { key: 'Escape' });
  expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
});

it('says how many messages are unread, capped at 9+', () => {
  const { rerender } = render(<AppHeader unreadMessages={3} />);
  expect(screen.getByRole('link', { name: 'Messages 3 unread' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Menu, 3 unread messages' })).toBeInTheDocument();
  rerender(<AppHeader unreadMessages={12} />);
  expect(screen.getByRole('link', { name: 'Messages 9+ unread' })).toBeInTheDocument();
});

it('only offers Admin to admins', () => {
  const { rerender } = render(<AppHeader />);
  const menu = openPhoneMenu();
  expect(menu.queryByText('Admin')).not.toBeInTheDocument();
  rerender(<AppHeader isAdmin />);
  expect(menu.getByText('Admin')).toBeInTheDocument();
});
