'use client'

import Button from '@/components/Button/Button'
import { deleteDay } from './actions'
import { useState } from 'react'
import { showToast } from '@/components/toast'
import type { Day } from './day-fields'
import { EditDayModal } from './edit-day-modal'

export function DayList({ days, planId }: { days: Day[]; planId: string }) {
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [editingDay, setEditingDay] = useState<Day | null>(null)

  async function handleDelete(day: Day) {
    if (!confirm(`Delete day ${day.day_number}?`)) {
      return
    }

    setDeletingId(day.id)
    const result = await deleteDay(day.id, planId)

    if (result?.error) {
      showToast(`The day wasn't deleted. ${result.error}`, 'error')
    }

    setDeletingId(null)
  }

  if (days.length === 0) {
    return (
      <p className="rounded-panel bg-surface p-5 text-ink-muted sm:p-8">No readings yet. Add the first day above.</p>
    )
  }

  return (
    <>
      <div className="bg-surface rounded-panel overflow-hidden">
        <div className="px-5 pt-5 pb-3 sm:px-8 sm:pt-8">
          <h2 className="text-2xl font-bold tracking-tight">Readings</h2>
        </div>

        <div className="divide-y divide-rule">
          {days.map((day) => (
            <div key={day.id} className="px-5 sm:px-8 py-4">
              <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 sm:gap-3 mb-2">
                      <span className="inline-flex items-center justify-center h-11 min-w-11 shrink-0 rounded-control bg-accent-wash px-1 font-bold text-accent-hover tabular-nums">
                        {day.day_number}
                      </span>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold break-words">
                          {day.scripture_reference}
                        </h3>
                        {day.date_assigned && (
                          <div className="text-ink-muted">
                            {new Date(day.date_assigned).toLocaleDateString('en-US', { timeZone: 'UTC', dateStyle: 'medium' })}
                          </div>
                        )}
                      </div>
                    </div>

                    {day.content_markdown && (
                      <p className="mt-2 text-ink-muted line-clamp-2 pl-0 sm:pl-13">
                        {day.content_markdown}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1">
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
