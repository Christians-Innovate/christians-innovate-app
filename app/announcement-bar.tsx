'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import LocalTime from '@/components/LocalTime/LocalTime'
import { trackAttendance } from './actions'

interface Meeting {
  id: string
  title: string
  description: string | null
  zoom_link: string
  meeting_date: string
}

interface AnnouncementBarProps {
  meeting: Meeting
  userId: string
}

const formatMeeting = (date: string) =>
  new Date(date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

/** The next meeting, above every page until it is dismissed. */
export function AnnouncementBar({ meeting, userId }: AnnouncementBarProps) {
  const [isVisible, setIsVisible] = useState(true)

  if (!isVisible) return null

  return (
    <section aria-label="Next meeting" className="bg-accent text-white">
      <div className="mx-auto flex max-w-6xl items-center gap-2 py-2 pr-2 pl-4 sm:gap-4 sm:px-8">
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 font-semibold break-words">{meeting.title}</p>
          <p className="line-clamp-2 text-sm">
            <LocalTime date={meeting.meeting_date} format={formatMeeting} />
            {meeting.description && <span className="hidden sm:inline">. {meeting.description}</span>}
          </p>
        </div>
        {/* A plain link: phones block windows opened after waiting for the server. */}
        <a
          href={meeting.zoom_link}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            trackAttendance(meeting.id, userId).catch((error) => console.error('Error tracking attendance:', error))
          }}
          className="inline-flex min-h-11 shrink-0 items-center rounded-control bg-white px-4 font-semibold text-accent hover:bg-accent-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Join<span className="sr-only"> the meeting</span>
        </a>
        <button
          type="button"
          onClick={() => setIsVisible(false)}
          aria-label="Dismiss announcement"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-white"
        >
          <X aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>
    </section>
  )
}
