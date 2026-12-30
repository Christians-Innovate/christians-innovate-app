'use client';

import { useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import NavMenu, { isCurrentLink, navItemClasses, type NavLink } from '@/components/NavMenu/NavMenu';
import { useDismiss } from '@/utils/use-dismiss';

interface NavGroup {
  label: string;
  links: NavLink[];
}

const NAV: (NavLink | NavGroup)[] = [
  { href: '/dashboard', label: 'Today' },
  {
    label: 'Discover',
    links: [
      { href: '/launch-prayer', label: 'Launch & Prayer' },
      { href: '/resources', label: 'Resources' },
    ],
  },
  {
    label: 'Community',
    links: [
      { href: '/directory', label: 'Directory' },
      { href: '/accountability', label: 'Accountability' },
    ],
  },
  { href: '/messages', label: 'Messages' },
];

interface AppHeaderProps {
  isAdmin?: boolean;
  unreadMessages?: number;
  /** Shown at every size, e.g. the notification bell. */
  notifications?: ReactNode;
  /** Shown on wide screens, e.g. the profile menu. Its links are repeated in the phone menu. */
  account?: ReactNode;
  /** The sign out button, for the phone menu. */
  signOut?: ReactNode;
}

const AppHeader = ({ isAdmin, unreadMessages = 0, notifications, account, signOut }: AppHeaderProps) => {
  const pathname = usePathname() ?? '';
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useDismiss(menuOpen, menuRef, (reason) => {
    if (reason === 'escape') triggerRef.current?.focus();
    setMenuOpen(false);
  });

  const renderLink = (link: NavLink) => {
    const isCurrent = isCurrentLink(link, pathname);
    return (
      <Link
        href={link.href}
        onClick={() => setMenuOpen(false)}
        aria-current={isCurrent ? 'page' : undefined}
        className={navItemClasses(isCurrent)}
      >
        {link.label}
        {link.href === '/messages' && unreadMessages > 0 && (
          <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-white">
            {unreadMessages > 9 ? '9+' : unreadMessages}
            <span className="sr-only"> unread</span>
          </span>
        )}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-40 bg-surface">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-8">
        <Link
          href="/"
          className="mr-auto flex min-h-11 items-center gap-2.5 text-lg leading-tight font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:mr-4"
        >
          {/* The globe from logo.png; its built-in wordmark is unreadable at this size. */}
          <span
            aria-hidden="true"
            className="h-[34px] w-[34px] shrink-0 bg-[url('/logo.png')] bg-[length:70px_56px] bg-[position:-18px_-1px] bg-no-repeat"
          />
          Christians Innovate
        </Link>

        <nav aria-label="Main" className="hidden flex-1 lg:block">
          <ul className="flex gap-1">
            {NAV.map((item) => (
              <li key={item.label}>{'links' in item ? <NavMenu {...item} /> : renderLink(item)}</li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          {notifications}
          <div className="hidden lg:block">{account}</div>
          <div ref={menuRef} className="lg:hidden">
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="phone-menu"
              aria-label={unreadMessages > 0 ? `Menu, ${unreadMessages} unread messages` : 'Menu'}
              className="relative flex h-11 w-11 items-center justify-center rounded-control focus-visible:outline-2 focus-visible:outline-accent"
            >
              {menuOpen ? <X aria-hidden="true" className="h-6 w-6" /> : <Menu aria-hidden="true" className="h-6 w-6" />}
              {unreadMessages > 0 && !menuOpen && (
                <span aria-hidden="true" className="absolute top-2 right-2 h-3 w-3 rounded-full border-2 border-surface bg-accent" />
              )}
            </button>
            <nav
              id="phone-menu"
              aria-label="Main"
              hidden={!menuOpen}
              className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain rounded-b-panel border-t border-rule bg-surface p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-lg shadow-lg"
            >
              <ul>
                {NAV.map((item) => (
                  <li key={item.label}>
                    {'links' in item ? (
                      <>
                        <h2 className="px-3.5 pt-4 pb-1 text-sm font-semibold text-ink-muted">{item.label}</h2>
                        <ul>
                          {item.links.map((link) => (
                            <li key={link.href}>{renderLink(link)}</li>
                          ))}
                        </ul>
                      </>
                    ) : (
                      renderLink(item)
                    )}
                  </li>
                ))}
              </ul>
              <ul className="mt-2 border-t border-rule pt-2">
                <li>{renderLink({ href: '/settings', label: 'Settings' })}</li>
                {isAdmin && <li>{renderLink({ href: '/admin/dashboard', label: 'Admin', section: '/admin' })}</li>}
                {signOut && <li>{signOut}</li>}
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AppHeader;
