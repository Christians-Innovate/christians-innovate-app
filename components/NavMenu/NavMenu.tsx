'use client';

import { useId, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { useDismiss } from '@/utils/use-dismiss';

export interface NavLink {
  href: string;
  label: string;
  /** The path this link covers, when that is wider than its href. */
  section?: string;
}

export const isCurrentLink = ({ href, section = href }: NavLink, pathname: string) =>
  pathname === section || pathname.startsWith(`${section}/`);

/** The look shared by every link and sub-menu button in the header. */
export const navItemClasses = (isCurrent: boolean) =>
  `flex min-h-11 items-center gap-1.5 rounded-control px-3.5 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
    isCurrent ? 'bg-accent-wash text-accent-hover' : 'text-ink-muted hover:text-ink'
  }`;

interface NavMenuProps {
  label: string;
  links: NavLink[];
}

/** A header item that opens a short list of links. Phones list the links directly instead. */
const NavMenu = ({ label, links }: NavMenuProps) => {
  const pathname = usePathname() ?? '';
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useDismiss(open, containerRef, (reason) => {
    if (reason === 'escape') triggerRef.current?.focus();
    setOpen(false);
  });

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={menuId}
        className={navItemClasses(links.some((link) => isCurrentLink(link, pathname)))}
      >
        {label}
        <ChevronDown aria-hidden="true" className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <ul
        id={menuId}
        hidden={!open}
        className="absolute top-full left-0 z-50 mt-2 w-56 rounded-control border border-rule bg-surface p-1.5 shadow-lg"
      >
        {links.map((link) => {
          const isCurrent = isCurrentLink(link, pathname);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={() => setOpen(false)}
                aria-current={isCurrent ? 'page' : undefined}
                className={navItemClasses(isCurrent)}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default NavMenu;
