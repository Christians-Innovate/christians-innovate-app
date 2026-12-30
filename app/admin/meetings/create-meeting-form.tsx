'use client'

import { useState } from 'react'
import { createMeeting } from './actions'
import { X, Loader2, Plus } from 'lucide-react'

export function CreateMeetingForm() {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)

    const meetingDateInput = formData.get('meeting_date') as string
    if (meetingDateInput) {
      formData.set('meeting_date', new Date(meetingDateInput).toISOString())
    }

    const result = await createMeeting(formData)

    if (result?.error) {
      setError(result.error)
      setLoading(false)
    } else {
      e.currentTarget.reset()
      setLoading(false)
      setIsOpen(false)
    }
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-control hover:bg-accent-hover font-semibold"
      >
        <Plus className="h-5 w-5" />
        Create Meeting
      </button>
    )
  }

  return (
    <div className="bg-surface rounded-panel p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-ink">Create New Meeting</h3>
        <button
          onClick={() => setIsOpen(false)}
          className="p-1 hover:bg-accent-wash rounded-control"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-ink mb-1">
            Meeting Title *
          </label>
          <input
            id="title"
            name="title"
            type="text"
            required
            placeholder="Thursday Night Meeting"
            className="w-full px-4 py-2 border border-rule-strong rounded-control focus-visible:outline-2 focus-visible:outline-accent"
          />
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-ink mb-1">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            rows={2}
            placeholder="Weekly fellowship and prayer meeting"
            className="w-full px-4 py-2 border border-rule-strong rounded-control focus-visible:outline-2 focus-visible:outline-accent resize-none"
          />
        </div>

        <div>
          <label htmlFor="zoom_link" className="block text-sm font-medium text-ink mb-1">
            Zoom Link *
          </label>
          <input
            id="zoom_link"
            name="zoom_link"
            type="url"
            required
            placeholder="https://zoom.us/j/..."
            className="w-full px-4 py-2 border border-rule-strong rounded-control focus-visible:outline-2 focus-visible:outline-accent"
          />
        </div>

        <div>
          <label htmlFor="meeting_date" className="block text-sm font-medium text-ink mb-1">
            Meeting Date & Time *
          </label>
          <input
            id="meeting_date"
            name="meeting_date"
            type="datetime-local"
            required
            className="w-full px-4 py-2 border border-rule-strong rounded-control focus-visible:outline-2 focus-visible:outline-accent"
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            id="is_active"
            name="is_active"
            type="checkbox"
            value="true"
            className="h-4 w-4 text-accent border-rule-strong rounded focus:ring-accent"
          />
          <label htmlFor="is_active" className="text-sm font-medium text-ink">
            Show in announcement bar immediately
          </label>
        </div>

        {error && (
          <div className="p-3 bg-danger-wash text-danger rounded-control text-sm">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-6 py-2 bg-accent text-white rounded-control hover:bg-accent-hover disabled:opacity-50 font-semibold"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              'Create Meeting'
            )}
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="px-6 py-2 bg-accent-wash text-ink rounded-control hover:bg-rule font-medium"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
