'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const LINKS = [
  { href: '/admin/dashboard', label: 'Overview' },
  { href: '/admin/plans', label: 'Reading plans' },
  { href: '/admin/meetings', label: 'Meetings' },
  { href: '/admin/members', label: 'Members' },
  { href: '/admin/email', label: 'Email', alsoAt: '/admin/inbox' },
]

export function AdminNav() {
  const pathname = usePathname() ?? ''
  const listRef = useRef<HTMLUListElement>(null)

  // On a phone the links scroll sideways, so bring the current one into view.
  useEffect(() => {
    const current = listRef.current?.querySelector<HTMLElement>('[aria-current]')
    const nav = listRef.current?.parentElement
    if (current && nav) nav.scrollLeft = current.offsetLeft - (nav.clientWidth - current.offsetWidth) / 2
  }, [pathname])

  return (
    <nav aria-label="Admin" className="relative overflow-x-auto bg-ink text-white">
      <ul ref={listRef} className="mx-auto flex h-14 max-w-6xl items-center gap-1 px-2 sm:px-6">
        {LINKS.map(({ href, label, alsoAt }) => {
          const isCurrent = pathname.startsWith(href) || (!!alsoAt && pathname.startsWith(alsoAt))
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent ? 'page' : undefined}
                className={`flex min-h-11 items-center rounded-control px-3 font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white ${
                  isCurrent ? 'bg-white text-ink' : 'hover:underline'
                }`}
              >
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
