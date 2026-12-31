import type { ReactNode } from 'react'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

interface AdminHeaderProps {
  title: ReactNode
  intro?: ReactNode
  back?: { href: string; label: string }
  /** The page's main action, e.g. a "Create" button. */
  children?: ReactNode
}

export function AdminHeader({ title, intro, back, children }: AdminHeaderProps) {
  return (
    <header className="px-3 sm:px-0">
      {back && (
        <Link
          href={back.href}
          className="-ml-1.5 inline-flex min-h-11 items-center gap-1 rounded-control pr-3 font-semibold text-accent hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-accent"
        >
          <ChevronLeft aria-hidden="true" className="h-5 w-5" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-title text-4xl font-extrabold tracking-tighter break-words sm:text-5xl">{title}</h1>
          {intro && <p className="mt-2 max-w-2xl text-ink-muted">{intro}</p>}
        </div>
        {children}
      </div>
    </header>
  )
}
