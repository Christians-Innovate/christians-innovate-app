'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import Button from '@/components/Button/Button'
import ReadingRow from '@/components/ReadingRow/ReadingRow'
import { SortControls } from './sort-controls'
import { getPlanDays, toggleProgress } from './actions'
import { isRead, readingStatus } from './plan-dates'
import { useLocalToday } from './use-local-today'
import type { PlanDay } from './types'

type SortOption = 'newest' | 'oldest' | 'day-asc' | 'day-desc'

interface ReadingProgressProps {
  initialDays: PlanDay[]
  planId: string
  hasMore: boolean
  /** YYYY-MM-DD */
  serverToday: string
}

export function ReadingProgress({ initialDays, planId, hasMore: initialHasMore, serverToday }: ReadingProgressProps) {
  const today = useLocalToday(serverToday)
  const [days, setDays] = useState<PlanDay[]>(initialDays)
  const [hasMore, setHasMore] = useState(initialHasMore)
  const [page, setPage] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [sortBy, setSortBy] = useState<SortOption>('day-asc')
  const sentinelRef = useRef<HTMLDivElement>(null)
  const isLoadingRef = useRef(false)

  const handleToggle = async (day: PlanDay) => {
    const formData = new FormData()
    formData.set('day_id', day.id)
    formData.set('current_status', String(isRead(day)))
    await toggleProgress(formData)
    setDays((prev) =>
      prev.map((item) => (item.id === day.id ? { ...item, user_progress: [{ is_completed: !isRead(day) }] } : item)),
    )
  }

  const loadMore = useCallback(async () => {
    if (isLoadingRef.current || !hasMore) return
    isLoadingRef.current = true
    setIsLoading(true)
    const nextPage = page + 1
    try {
      const result = await getPlanDays(planId, nextPage, 10)
      setDays((prev) => [...prev, ...result.days])
      setHasMore(result.hasMore)
      setPage(nextPage)
    } finally {
      isLoadingRef.current = false
      setIsLoading(false)
    }
  }, [hasMore, page, planId])

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMore()
        }
      },
      { rootMargin: '100px', threshold: 0 },
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [loadMore])

  const sortedDays = [...days].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      case 'oldest':
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      case 'day-asc':
        return a.day_number - b.day_number
      case 'day-desc':
        return b.day_number - a.day_number
      default:
        return 0
    }
  })

  return (
    <div>
      <SortControls currentSort={sortBy} onSortChange={setSortBy} />

      {sortedDays.length > 0 ? (
        <ul className="divide-y divide-rule border-y border-rule">
          {sortedDays.map((day) => (
            <li key={day.id} className="flex items-center gap-2">
              <div className="min-w-0 flex-1">
                <ReadingRow
                  day={day.day_number}
                  reference={day.scripture_reference}
                  href={`/dashboard/day/${day.id}`}
                  status={readingStatus(day, today)}
                />
              </div>
              <Button
                variant="quiet"
                size="sm"
                className="shrink-0"
                onClick={() => handleToggle(day)}
                aria-label={`${isRead(day) ? 'Mark as not read' : 'Mark as read'}: ${day.scripture_reference}`}
              >
                {isRead(day) ? 'Undo' : 'Mark as read'}
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-8 text-ink-muted">This plan has no readings yet.</p>
      )}

      {/* Infinite scroll sentinel */}
      <div ref={sentinelRef} className="h-12 flex items-center justify-center mt-4">
        {isLoading && (
          <div className="flex items-center gap-2 text-sm text-ink-muted">
            <div className="h-4 w-4 border-2 border-rule-strong border-t-accent rounded-full animate-spin" />
            Loading more days
          </div>
        )}
        {!hasMore && days.length > 0 && (
          <p className="text-sm text-ink-muted">
            That is all {days.length} {days.length === 1 ? 'day' : 'days'}
          </p>
        )}
      </div>
    </div>
  )
}
