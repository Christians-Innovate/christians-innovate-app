'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { approveJoinRequest, rejectJoinRequest } from '@/app/accountability/actions'
import Avatar from '@/components/Avatar/Avatar'
import Button from '@/components/Button/Button'
import { showToast } from '@/components/toast'

export interface JoinRequest {
  id: string
  requester_id: string
  created_at: string
  message: string | null
  requester: {
    full_name: string | null
    avatar_url: string | null
  }
}

interface PendingJoinRequestsProps {
  requests: JoinRequest[]
  groupName: string
}

export function PendingJoinRequests({ requests: initialRequests, groupName }: PendingJoinRequestsProps) {
  const router = useRouter()
  const [requests, setRequests] = useState(initialRequests)
  const [pending, setPending] = useState<{ id: string; choice: 'approve' | 'decline' } | null>(null)

  useEffect(() => {
    setRequests(initialRequests)
  }, [initialRequests])

  const answer = async (id: string, name: string, choice: 'approve' | 'decline') => {
    setPending({ id, choice })
    try {
      const result = await (choice === 'approve' ? approveJoinRequest : rejectJoinRequest)(id)
      if (result.error) {
        showToast(result.error, 'error')
      } else {
        setRequests((prev) => prev.filter((request) => request.id !== id))
        showToast(choice === 'approve' ? `${name} joined ${groupName}` : 'Request declined', 'success')
        router.refresh()
      }
    } catch {
      showToast('That did not go through. Please try again.', 'error')
    } finally {
      setPending(null)
    }
  }

  if (requests.length === 0) return null

  return (
    <section aria-label={`Requests to join ${groupName}`} className="rounded-panel bg-surface p-5 sm:p-8">
      <h2 className="text-2xl font-bold tracking-tight break-words">
        {requests.length} {requests.length === 1 ? 'person wants' : 'people want'} to join {groupName}
      </h2>
      <ul className="mt-2 divide-y divide-rule">
        {requests.map((request) => {
          const name = request.requester.full_name || 'Unknown member'
          return (
            <li key={request.id} className="flex flex-col gap-3 py-4 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <Avatar name={name} src={request.requester.avatar_url} size={44} />
                <div className="min-w-0">
                  <p className="font-semibold break-words">{name}</p>
                  {request.message && <p className="break-words text-ink-muted">{request.message}</p>}
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                {(['approve', 'decline'] as const).map((choice) => (
                  <Button
                    key={choice}
                    variant={choice === 'approve' ? 'primary' : 'secondary'}
                    className="flex-1 sm:flex-none"
                    aria-label={`${choice === 'approve' ? 'Approve' : 'Decline'} ${name}`}
                    disabled={pending !== null}
                    pendingLabel={pending?.id === request.id && pending.choice === choice && 'Saving…'}
                    onClick={() => answer(request.id, name, choice)}
                  >
                    {choice === 'approve' ? 'Approve' : 'Decline'}
                  </Button>
                ))}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
