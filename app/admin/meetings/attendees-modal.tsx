'use client'

import Avatar from '@/components/Avatar/Avatar'
import Button from '@/components/Button/Button'
import { useState } from 'react'
import { addManualAttendee, removeAttendee } from './actions'
import { X, Loader2, UserPlus } from 'lucide-react'

interface Attendee {
  user_id: string
  attended_at: string
  user_profiles?: {
    full_name: string | null
    email: string | null
    avatar_url: string | null
  }
}

interface AttendeesModalProps {
  meetingId: string
  meetingTitle: string
  attendees: Attendee[]
  onClose: () => void
}

export function AttendeesModal({ meetingId, meetingTitle, attendees, onClose }: AttendeesModalProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [removingId, setRemovingId] = useState<string | null>(null)

  const handleAddAttendee = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return

    setLoading(true)
    setError(null)

    const result = await addManualAttendee(meetingId, email.trim())

    if (result?.error) {
      setError(result.error)
      setLoading(false)
    } else {
      setEmail('')
      setLoading(false)
    }
  }

  const handleRemoveAttendee = async (userId: string) => {
    if (!confirm('Remove this attendee from the list?')) return

    setRemovingId(userId)
    await removeAttendee(meetingId, userId)
    setRemovingId(null)
  }

  return (
    <div className="fixed inset-0 bg-ink/60 z-50 flex items-center justify-center p-4">
      <div className="bg-surface rounded-panel max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="bg-surface border-b border-rule p-6 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold text-ink">Meeting Attendees</h3>
            <p className="text-sm text-ink-muted mt-1">{meetingTitle}</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-1 hover:bg-accent-wash rounded-control"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 border-b border-rule">
          <h4 className="text-sm font-semibold text-ink mb-3">Add Attendee Manually</h4>
          <form onSubmit={handleAddAttendee} className="flex gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              aria-label="Email address"
              className="min-w-0 flex-1 px-4 py-2 border border-rule-strong rounded-control focus-visible:outline-2 focus-visible:outline-accent text-sm"
            />
            <button
              type="submit"
              disabled={loading || !email.trim()}
              className="inline-flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-control hover:bg-accent-hover disabled:opacity-50 font-semibold text-sm"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  Add
                </>
              )}
            </button>
          </form>
          {error && (
            <p className="text-sm text-danger mt-2">{error}</p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <h4 className="text-sm font-semibold text-ink mb-3">
            Attendees ({attendees.length})
          </h4>

          {attendees.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-ink-muted">No attendees yet</p>
            </div>
          ) : (
            <div className="divide-y divide-rule">
              {attendees.map((attendee) => (
                <div
                  key={attendee.user_id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex items-center gap-3">
                    <Avatar name={attendee.user_profiles?.full_name || 'User'} src={attendee.user_profiles?.avatar_url} size={40} />
                    <div>
                      <p className="font-medium text-ink">
                        {attendee.user_profiles?.full_name || 'Anonymous User'}
                      </p>
                      <p className="text-sm text-ink-muted">
                        {attendee.user_profiles?.email || 'No email'}
                      </p>
                      <p className="text-xs text-ink-muted">
                        Joined: {new Date(attendee.attended_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="quiet"
                    size="sm"
                    pendingLabel={removingId === attendee.user_id && 'Removing'}
                    onClick={() => handleRemoveAttendee(attendee.user_id)}
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-rule p-4 bg-page">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-rule text-ink rounded-control hover:bg-rule font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
