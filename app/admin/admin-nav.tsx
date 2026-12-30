'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const LINKS = [
  { href: '/admin/dashboard', label: 'Overview' },
  { href: '/admin/plans', label: 'Reading plans' },
  { href: '/admin/meetings', label: 'Meetings' },
  { href: '/admin/members', label: 'Members' },
  { href: '/admin/email', label: 'Email' },
]

export function AdminNav() {
  const pathname = usePathname() ?? ''

  return (
    <nav aria-label="Admin" className="overflow-x-auto bg-ink text-white">
      <ul className="mx-auto flex h-12 max-w-6xl items-center gap-1 px-2 text-sm sm:px-6">
        {LINKS.map(({ href, label }) => {
          const isCurrent = pathname.startsWith(href)
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent ? 'page' : undefined}
                className={`block rounded-control px-3 py-1.5 font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-white ${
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
