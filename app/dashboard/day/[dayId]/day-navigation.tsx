'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface SiblingDay {
  id: string
  day_number: number
}

interface DayNavigationProps {
  prevDay: SiblingDay | null
  nextDay: SiblingDay | null
  currentDayNumber: number
}

export function DayNavigation({
  prevDay,
  nextDay,
  currentDayNumber,
}: DayNavigationProps) {
  const router = useRouter()

  // Keyboard navigation: left/right arrow keys
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Don't navigate if user is typing in an input/textarea
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

      // Ignore auto-repeated keydown events when key is held down
      if (e.repeat) return

      if (e.key === 'ArrowLeft' && prevDay) {
        e.preventDefault()
        router.push(`/dashboard/day/${prevDay.id}`)
      } else if (e.key === 'ArrowRight' && nextDay) {
        e.preventDefault()
        router.push(`/dashboard/day/${nextDay.id}`)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [prevDay, nextDay, router])

  const prevHref = prevDay ? `/dashboard/day/${prevDay.id}` : null
  const nextHref = nextDay ? `/dashboard/day/${nextDay.id}` : null

  return (
    <>
      {/* Desktop: Floating side arrows in the gutters */}
      <div className="hidden xl:block">
        {/* Previous day - left gutter */}
        <div className="fixed top-1/2 -translate-y-1/2 left-[calc(50%-32rem-4rem)]">
          {prevHref ? (
            <Link
              href={prevHref}
              className="group flex items-center justify-center w-12 h-12 rounded-control bg-page hover:bg-accent-wash focus-visible:outline-2 focus-visible:outline-accent"
              aria-label={`Go to Day ${prevDay!.day_number}`}
              title={`Day ${prevDay!.day_number}`}
            >
              <ChevronLeft className="h-5 w-5 text-ink-muted group-hover:text-ink transition-colors" />
            </Link>
          ) : (
            <div className="flex items-center justify-center w-12 h-12 rounded-control bg-page opacity-40">
              <ChevronLeft className="h-5 w-5 text-ink-muted" />
            </div>
          )}
        </div>

        {/* Next day - right gutter */}
        <div className="fixed top-1/2 -translate-y-1/2 right-[calc(50%-32rem-4rem)]">
          {nextHref ? (
            <Link
              href={nextHref}
              className="group flex items-center justify-center w-12 h-12 rounded-control bg-page hover:bg-accent-wash focus-visible:outline-2 focus-visible:outline-accent"
              aria-label={`Go to Day ${nextDay!.day_number}`}
              title={`Day ${nextDay!.day_number}`}
            >
              <ChevronRight className="h-5 w-5 text-ink-muted group-hover:text-ink transition-colors" />
            </Link>
          ) : (
            <div className="flex items-center justify-center w-12 h-12 rounded-control bg-page opacity-40">
              <ChevronRight className="h-5 w-5 text-ink-muted" />
            </div>
          )}
        </div>
      </div>

      {/* Mobile/Tablet: Sticky bottom navigation bar */}
      <div className="fixed bottom-0 inset-x-0 xl:hidden z-50">
        <div className="border-t border-rule bg-surface">
          <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
            {/* Previous button */}
            {prevHref ? (
              <Link
                href={prevHref}
                className="flex items-center gap-2 min-h-11 px-4 rounded-control bg-accent-wash hover:bg-rule transition-colors"
                aria-label={`Go to Day ${prevDay!.day_number}`}
              >
                <ChevronLeft className="h-4 w-4 text-ink" />
                <span className="text-sm font-medium text-ink hidden sm:inline">
                  Day {prevDay!.day_number}
                </span>
              </Link>
            ) : (
              <div className="flex items-center gap-2 min-h-11 px-4 rounded-control bg-page opacity-40">
                <ChevronLeft className="h-4 w-4 text-ink-muted" />
                <span className="text-sm font-medium text-ink-muted hidden sm:inline">
                  Prev
                </span>
              </div>
            )}

            {/* Center: Day indicator */}
            <div className="flex flex-col items-center">
              <span className="text-sm font-semibold text-ink">
                Day {currentDayNumber}
              </span>
            </div>

            {/* Next button */}
            {nextHref ? (
              <Link
                href={nextHref}
                className="flex items-center gap-2 min-h-11 px-4 rounded-control bg-accent hover:bg-accent-hover transition-colors"
                aria-label={`Go to Day ${nextDay!.day_number}`}
              >
                <span className="text-sm font-medium text-white hidden sm:inline">
                  Day {nextDay!.day_number}
                </span>
                <ChevronRight className="h-4 w-4 text-white" />
              </Link>
            ) : (
              <div className="flex items-center gap-2 min-h-11 px-4 rounded-control bg-page opacity-40">
                <span className="text-sm font-medium text-ink-muted hidden sm:inline">
                  Next
                </span>
                <ChevronRight className="h-4 w-4 text-ink-muted" />
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
