'use client'

import Button, { buttonClasses } from '@/components/Button/Button'
import { useState } from 'react'
import { toggleMeetingActive, deleteMeeting, duplicateMeeting } from './actions'
import LocalTime from '@/components/LocalTime/LocalTime'
import { showToast } from '@/components/toast'
import { MeetingDialog } from './meeting-dialog'
import { AttendeesModal } from './attendees-modal'

interface Meeting {
  id: string
  title: string
  description: string | null
  zoom_link: string
  meeting_date: string
  is_active: boolean
  created_at: string
  attendance_count?: number
  attendees?: { user_id: string; attended_at: string; user_profiles?: { full_name: string | null; email: string | null; avatar_url: string | null } }[]
}

interface MeetingListProps {
  meetings: Meeting[]
}

export function MeetingList({ meetings }: MeetingListProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [actionType, setActionType] = useState<string | null>(null)
  const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null)
  const [viewingAttendees, setViewingAttendees] = useState<string | null>(null)
  // Looked up each time, so the list changes as people are added and removed
  const viewed = meetings.find((meeting) => meeting.id === viewingAttendees)

  const report = (result?: { error?: string }) => {
    if (result?.error) showToast(result.error, 'error')
  }

  const handleToggleActive = async (meetingId: string, currentStatus: boolean) => {
    setLoadingId(meetingId)
    setActionType('toggle')
    report(await toggleMeetingActive(meetingId, currentStatus))
    setLoadingId(null)
    setActionType(null)
  }

  const handleDuplicate = async (meetingId: string) => {
    setLoadingId(meetingId)
    setActionType('duplicate')
    report(await duplicateMeeting(meetingId))
    setLoadingId(null)
    setActionType(null)
  }

  const handleDelete = async (meetingId: string) => {
    if (!confirm('Delete this meeting? This cannot be undone.')) return

    setLoadingId(meetingId)
    setActionType('delete')
    report(await deleteMeeting(meetingId))
    setLoadingId(null)
    setActionType(null)
  }

  if (meetings.length === 0) {
    return (
      <p className="rounded-panel bg-surface p-5 text-ink-muted sm:p-8">No meetings yet. Create the first one.</p>
    )
  }

  return (
    <div className="space-y-2 sm:space-y-4">
      {meetings.map((meeting) => {
        const meetingDate = new Date(meeting.meeting_date)
        const startOfToday = new Date()
        startOfToday.setHours(0, 0, 0, 0)
        const isPast = meetingDate < startOfToday
        const isLoading = loadingId === meeting.id

        return (
          <div
            key={meeting.id}
            className={`rounded-panel bg-surface p-5 sm:p-8 ${meeting.is_active ? 'ring-2 ring-accent' : ''}`}
          >
            <p className={meeting.is_active ? 'font-semibold text-accent' : 'text-ink-muted'}>
              {meeting.is_active ? 'Showing to members' : isPast ? 'Past' : 'Not showing to members'}
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight break-words">{meeting.title}</h2>
            <p className="mt-1 text-lg">
              <LocalTime
                date={meeting.meeting_date}
                format={(date) => new Date(date).toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'short' })}
              />
            </p>
            {meeting.description && <p className="mt-1 text-ink-muted">{meeting.description}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-1">
                <a
                href={meeting.zoom_link}
                target="_blank"
                rel="noopener noreferrer"
                className={`${buttonClasses('secondary', 'sm')} mr-2`}
              >
                Open Zoom link
              </a>
              {meeting.attendance_count !== undefined && (
                <Button variant="quiet" size="sm" onClick={() => setViewingAttendees(meeting.id)}>
                  Who came ({meeting.attendance_count})
                </Button>
              )}
                <Button variant="quiet" size="sm" onClick={() => setEditingMeeting(meeting)}>
                  Edit
                </Button>
                <Button
                  variant="quiet"
                  size="sm"
                  pendingLabel={isLoading && actionType === 'toggle' && 'Saving'}
                  onClick={() => handleToggleActive(meeting.id, meeting.is_active)}
                >
                  {meeting.is_active ? 'Hide' : 'Show to members'}
                </Button>
                <Button
                  variant="quiet"
                  size="sm"
                  pendingLabel={isLoading && actionType === 'duplicate' && 'Copying'}
                  onClick={() => handleDuplicate(meeting.id)}
                >
                  Duplicate
                </Button>
                <Button
                  variant="quiet"
                  size="sm"
                  pendingLabel={isLoading && actionType === 'delete' && 'Deleting'}
                  onClick={() => handleDelete(meeting.id)}
                >
                  Delete
                </Button>
            </div>
          </div>
        )
      })}

      {editingMeeting && <MeetingDialog meeting={editingMeeting} onClose={() => setEditingMeeting(null)} />}

      {viewed && (
        <AttendeesModal
          meetingId={viewed.id}
          meetingTitle={viewed.title}
          attendees={viewed.attendees || []}
          onClose={() => setViewingAttendees(null)}
        />
      )}
    </div>
  )
}
