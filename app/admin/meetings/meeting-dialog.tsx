'use client'

import Button from '@/components/Button/Button'
import CheckboxRow from '@/components/CheckboxRow/CheckboxRow'
import Dialog from '@/components/Dialog/Dialog'
import Message from '@/components/Message/Message'
import TextField from '@/components/TextField/TextField'
import { useSaveForm } from '../use-save-form'
import { createMeeting, updateMeeting } from './actions'

export interface EditableMeeting {
  id: string
  title: string
  description: string | null
  zoom_link: string
  meeting_date: string
  is_active: boolean
}

/** The admin's own local time, in the form a date and time field needs. */
function toFieldValue(dateString: string) {
  const date = new Date(dateString)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** Creates a meeting, or changes the one it is given. */
export function MeetingDialog({ meeting, onClose }: { meeting?: EditableMeeting; onClose: () => void }) {
  const { error, isSaving, handleSubmit } = useSaveForm((data) => {
    data.set('meeting_date', new Date(data.get('meeting_date') as string).toISOString())
    return meeting ? updateMeeting(meeting.id, data) : createMeeting(data)
  }, onClose)

  return (
    <Dialog
      title={meeting ? 'Edit meeting' : 'Create a meeting'}
      onClose={onClose}
      footer={
        <Button type="submit" form="meeting-form" pendingLabel={isSaving && 'Saving…'}>
          {meeting ? 'Save changes' : 'Create meeting'}
        </Button>
      }
    >
      <form id="meeting-form" onSubmit={handleSubmit} className="space-y-4">
        <TextField label="Title" name="title" required defaultValue={meeting?.title} placeholder="Thursday night meeting" />
        <TextField
          label="Description (optional)"
          name="description"
          multiline
          rows={2}
          defaultValue={meeting?.description ?? undefined}
        />
        <TextField
          label="Zoom link"
          name="zoom_link"
          type="url"
          inputMode="url"
          required
          defaultValue={meeting?.zoom_link}
          placeholder="https://zoom.us/j/..."
        />
        <TextField
          label="Date and time"
          name="meeting_date"
          type="datetime-local"
          required
          defaultValue={meeting && toFieldValue(meeting.meeting_date)}
          hint="In your own time zone."
        />
        <CheckboxRow
          name="is_active"
          value="true"
          defaultChecked={meeting?.is_active}
          label="Show to members"
          description="Puts it at the top of every page, in place of any other meeting."
        />
        {error && <Message>{error}</Message>}
      </form>
    </Dialog>
  )
}
