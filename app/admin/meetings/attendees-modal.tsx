'use client'

import { useState } from 'react'
import Avatar from '@/components/Avatar/Avatar'
import Button from '@/components/Button/Button'
import Dialog from '@/components/Dialog/Dialog'
import TextField from '@/components/TextField/TextField'
import { showToast } from '@/components/toast'
import { useSaveForm } from '../use-save-form'
import { addManualAttendee, removeAttendee } from './actions'

interface Attendee {
  user_id: string
  attended_at: string
  user_profiles?: {
    full_name: string | null
    email: string | null
    avatar_url: string | null
  } | null
}

interface AttendeesModalProps {
  meetingId: string
  meetingTitle: string
  attendees: Attendee[]
  onClose: () => void
}

export function AttendeesModal({ meetingId, meetingTitle, attendees, onClose }: AttendeesModalProps) {
  const [removingId, setRemovingId] = useState<string | null>(null)
  const { error, isSaving, handleSubmit } = useSaveForm(
    (data) => addManualAttendee(meetingId, (data.get('email') as string).trim()),
    (form) => form.reset(),
  )

  const handleRemove = async (userId: string) => {
    if (!confirm('Take this person off the list?')) return
    setRemovingId(userId)
    const result = await removeAttendee(meetingId, userId)
    if (result?.error) showToast(result.error, 'error')
    setRemovingId(null)
  }

  return (
    <Dialog title="Who came" description={meetingTitle} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <TextField
            label="Add someone by email"
            name="email"
            type="email"
            inputMode="email"
            autoCapitalize="none"
            required
            error={error}
          />
        </div>
        <Button type="submit" variant="secondary" pendingLabel={isSaving && 'Adding…'} className="mt-6.5">
          Add
        </Button>
      </form>

      <h3 className="mt-6 text-lg font-bold">
        {attendees.length} {attendees.length === 1 ? 'person' : 'people'}
      </h3>
      {attendees.length === 0 ? (
        <p className="mt-1 text-ink-muted">Nobody has joined yet.</p>
      ) : (
        <ul className="divide-y divide-rule">
          {attendees.map((attendee) => (
            <li key={attendee.user_id} className="flex items-center gap-3 py-3">
              <Avatar name={attendee.user_profiles?.full_name || 'Member'} src={attendee.user_profiles?.avatar_url} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold break-words">{attendee.user_profiles?.full_name || 'Member'}</p>
                <p className="text-sm break-all text-ink-muted">{attendee.user_profiles?.email || 'No email'}</p>
                <p className="text-sm text-ink-muted">
                  Joined{' '}
                  {new Date(attendee.attended_at).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
                </p>
              </div>
              <Button
                variant="quiet"
                size="sm"
                pendingLabel={removingId === attendee.user_id && 'Removing'}
                onClick={() => handleRemove(attendee.user_id)}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Dialog>
  )
}
