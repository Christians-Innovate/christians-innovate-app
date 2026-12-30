'use client'

import Button from '@/components/Button/Button'
import { deleteDay } from './actions'
import { useState } from 'react'
import { BookOpen } from 'lucide-react'
import { EditDayModal } from './edit-day-modal'

type Day = {
  id: string
  plan_id: string
  day_number: number
  date_assigned: string | null
  scripture_reference: string
  content_markdown: string | null
  created_at: string
}

export function DayList({ days, planId }: { days: Day[]; planId: string }) {
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [editingDay, setEditingDay] = useState<Day | null>(null)

  async function handleDelete(day: Day) {
    if (!confirm(`Are you sure you want to delete Day ${day.day_number}?`)) {
      return
    }

    setDeletingId(day.id)
    const result = await deleteDay(day.id, planId)

    if (result?.error) {
      alert('Error deleting day: ' + result.error)
    }

    setDeletingId(null)
  }

  if (days.length === 0) {
    return (
      <div className="bg-surface rounded-panel p-12 text-center">
        <BookOpen className="mx-auto h-12 w-12 text-ink-muted mb-4" />
        <h3 className="text-lg font-medium text-ink mb-2">No days yet</h3>
        <p className="text-ink-muted">Add your first daily reading to get started.</p>
      </div>
    )
  }

  return (
    <>
      <div className="bg-surface rounded-panel overflow-hidden">
        <div className="px-4 pt-6 pb-3 sm:px-8">
          <h3 className="text-2xl font-bold tracking-tight">Daily Readings</h3>
        </div>

        <div className="divide-y divide-rule">
          {days.map((day) => (
            <div key={day.id} className="px-4 sm:px-8 py-4">
              <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 sm:gap-3 mb-2">
                      <span className="inline-flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-accent-wash text-accent font-bold text-xs sm:text-sm">
                        {day.day_number}
                      </span>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-base sm:text-lg font-semibold text-ink">
                          {day.scripture_reference}
                        </h4>
                        {day.date_assigned && (
                          <div className="flex items-center gap-1 text-xs sm:text-sm text-ink-muted mt-1">
                            {new Date(day.date_assigned).toLocaleDateString(undefined, { timeZone: 'UTC' })}
                          </div>
                        )}
                      </div>
                    </div>

                    {day.content_markdown && (
                      <p className="text-sm sm:text-base text-ink-muted mt-2 line-clamp-2 pl-0 sm:pl-13">
                        {day.content_markdown}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                  <Button variant="secondary" size="sm" onClick={() => setEditingDay(day)}>
                    Edit
                  </Button>
                  <Button
                    variant="quiet"
                    size="sm"
                    pendingLabel={deletingId === day.id && 'Deleting'}
                    onClick={() => handleDelete(day)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {editingDay && (
        <EditDayModal
          day={editingDay}
          onClose={() => setEditingDay(null)}
        />
      )}
    </>
  )
}
