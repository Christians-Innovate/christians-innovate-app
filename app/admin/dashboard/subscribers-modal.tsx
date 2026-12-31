'use client'

import { useEffect, useState } from 'react'
import Avatar from '@/components/Avatar/Avatar'
import Dialog from '@/components/Dialog/Dialog'
import Message from '@/components/Message/Message'
import ProgressBar from '@/components/ProgressBar/ProgressBar'
import { getPlanSubscribers, type SubscriberProgress } from './actions'

interface SubscribersModalProps {
  planId: string
  planTitle: string
  onClose: () => void
}

function formatDate(dateString: string | null) {
  if (!dateString) return 'never'
  const date = new Date(dateString)
  const daysAgo = Math.floor((Date.now() - date.getTime()) / 86_400_000)
  if (daysAgo <= 0) return 'today'
  if (daysAgo === 1) return 'yesterday'
  if (daysAgo < 7) return `${daysAgo} days ago`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function SubscribersModal({ planId, planTitle, onClose }: SubscribersModalProps) {
  const [subscribers, setSubscribers] = useState<SubscriberProgress[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isCurrent = true
    getPlanSubscribers(planId)
      .then((result) => {
        if (!isCurrent) return
        if (result.error) setError(result.error)
        else setSubscribers(result.data || [])
      })
      .catch(() => isCurrent && setError('Please check your connection and try again.'))
    return () => {
      isCurrent = false
    }
  }, [planId])

  return (
    <Dialog
      title={planTitle}
      description={subscribers ? `${subscribers.length} ${subscribers.length === 1 ? 'person' : 'people'} reading` : undefined}
      onClose={onClose}
      size="lg"
    >
      {error && <Message>We couldn&apos;t load the readers. {error}</Message>}
      {!error && !subscribers && <p className="text-ink-muted">Loading readers</p>}
      {subscribers?.length === 0 && <p className="text-ink-muted">Nobody has started this plan yet.</p>}
      {!!subscribers?.length && (
        <ul className="-my-4 divide-y divide-rule">
          {subscribers.map((person) => (
            <li key={person.user_id} className="flex gap-3 py-4">
              <Avatar name={person.full_name} src={person.avatar_url} size={44} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold break-words">{person.full_name}</p>
                <p className="text-ink-muted">
                  {person.completed_days} of {person.total_days} days read, {person.completion_percentage}%
                  {person.current_day ? `. Now on day ${person.current_day}` : ''}
                </p>
                <ProgressBar
                  value={person.completion_percentage}
                  label={`${person.full_name}: progress`}
                  className="my-2"
                />
                <p className="text-sm text-ink-muted">
                  Last read {formatDate(person.last_activity)}. Started {formatDate(person.subscribed_at)}.
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Dialog>
  )
}
