import { fireEvent, render, screen } from '@testing-library/react';
import { usePathname } from 'next/navigation';
import NavMenu from './NavMenu';

jest.mock('next/navigation', () => ({ usePathname: jest.fn(() => '/dashboard') }));

const links = [{ href: '/resources', label: 'Resources' }];

it('uses disclosure semantics and returns focus to the open trigger on Escape', () => {
  render(
    <>
      <NavMenu label="Discover" links={links} />
      <NavMenu label="Community" links={[]} />
    </>,
  );
  const trigger = screen.getByRole('button', { name: 'Discover' });
  expect(trigger).not.toHaveAttribute('aria-haspopup');
  fireEvent.click(trigger);
  const link = screen.getByRole('link', { name: 'Resources' });
  expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  link.focus();
  fireEvent.keyDown(link, { key: 'Escape' });
  expect(trigger).toHaveFocus();
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
  expect(screen.queryByRole('link', { name: 'Resources' })).not.toBeInTheDocument();
});

it('closes when you click elsewhere, and marks the page you are on', () => {
  jest.mocked(usePathname).mockReturnValue('/resources');
  render(<NavMenu label="Discover" links={links} />);
  fireEvent.click(screen.getByRole('button', { name: 'Discover' }));
  expect(screen.getByRole('link', { name: 'Resources' })).toHaveAttribute('aria-current', 'page');
  fireEvent.mouseDown(document.body);
  expect(screen.queryByRole('link', { name: 'Resources' })).not.toBeInTheDocument();
});
