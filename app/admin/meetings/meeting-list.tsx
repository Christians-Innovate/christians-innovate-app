'use client'

import Button, { buttonClasses } from '@/components/Button/Button'
import { useState } from 'react'
import { toggleMeetingActive, deleteMeeting, duplicateMeeting } from './actions'
import { Calendar, Users } from 'lucide-react'
import { EditMeetingModal } from './edit-meeting-modal'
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
  const [viewingAttendees, setViewingAttendees] = useState<Meeting | null>(null)

  const handleToggleActive = async (meetingId: string, currentStatus: boolean) => {
    setLoadingId(meetingId)
    setActionType('toggle')
    await toggleMeetingActive(meetingId, currentStatus)
    setLoadingId(null)
    setActionType(null)
  }

  const handleDuplicate = async (meetingId: string) => {
    setLoadingId(meetingId)
    setActionType('duplicate')
    await duplicateMeeting(meetingId)
    setLoadingId(null)
    setActionType(null)
  }

  const handleDelete = async (meetingId: string) => {
    if (!confirm('Are you sure you want to delete this meeting?')) return

    setLoadingId(meetingId)
    setActionType('delete')
    await deleteMeeting(meetingId)
    setLoadingId(null)
    setActionType(null)
  }

  if (meetings.length === 0) {
    return (
      <div className="text-center py-12 bg-surface rounded-panel">
        <Calendar className="h-12 w-12 text-ink-muted mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-ink mb-2">No meetings yet</h3>
        <p className="text-ink-muted">Create your first meeting to get started.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {meetings.map((meeting) => {
        const meetingDate = new Date(meeting.meeting_date)
        const startOfToday = new Date()
        startOfToday.setHours(0, 0, 0, 0)
        const isPast = meetingDate < startOfToday
        const isLoading = loadingId === meeting.id

        return (
          <div
            key={meeting.id}
            className={`bg-surface border rounded-control p-6 ${meeting.is_active ? 'border-accent ring-1 ring-accent' : 'border-rule'
              }`}
          >
            <div className="flex flex-col items-start justify-between gap-4 mb-4 sm:flex-row">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-ink">{meeting.title}</h3>
                  {meeting.is_active && (
                    <span className="px-2 py-1 bg-accent-wash text-accent-hover text-xs font-medium rounded-full">
                      Active
                    </span>
                  )}
                  {isPast && (
                    <span className="px-2 py-1 bg-accent-wash text-ink-muted text-xs font-medium rounded-full">
                      Past
                    </span>
                  )}
                </div>
                {meeting.description && (
                  <p className="text-sm text-ink-muted mb-3">{meeting.description}</p>
                )}
                <div className="flex flex-wrap gap-4 text-sm text-ink-muted">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>
                      {meetingDate.toLocaleDateString('en-US', {
                        weekday: 'long',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  {meeting.attendance_count !== undefined && (
                    <button
                      onClick={() => setViewingAttendees(meeting)}
                      className="flex items-center gap-2 text-accent hover:text-accent-hover hover:underline cursor-pointer"
                    >
                      <Users className="h-4 w-4" />
                      <span>{meeting.attendance_count} attendees</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-1 sm:justify-end">
                <a href={meeting.zoom_link} target="_blank" rel="noopener noreferrer" className={buttonClasses('secondary', 'sm')}>
                  Open Zoom link
                </a>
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

            <div className="pt-3 border-t border-rule">
              <p className="text-xs text-ink-muted">
                Created {new Date(meeting.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
        )
      })}

      {editingMeeting && (
        <EditMeetingModal
          meeting={editingMeeting}
          onClose={() => setEditingMeeting(null)}
        />
      )}

      {viewingAttendees && (
        <AttendeesModal
          meetingId={viewingAttendees.id}
          meetingTitle={viewingAttendees.title}
          attendees={viewingAttendees.attendees || []}
          onClose={() => setViewingAttendees(null)}
        />
      )}
    </div>
  )
}
