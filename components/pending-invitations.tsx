'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { acceptInvitation, declineInvitation } from '@/app/accountability/actions'
import Button from '@/components/Button/Button'
import { showToast } from '@/components/toast'

export interface PendingInvitation {
  id: string
  group_id: string
  invited_by: string
  status: string
  created_at: string
  group: {
    name: string
    target_objective: string
  }
  inviter: {
    full_name: string | null
    avatar_url: string | null
  }
}

export function PendingInvitations({ invitations: initialInvitations }: { invitations: PendingInvitation[] }) {
  const router = useRouter()
  const [invitations, setInvitations] = useState(initialInvitations)
  const [pending, setPending] = useState<{ id: string; choice: 'accept' | 'decline' } | null>(null)

  useEffect(() => {
    setInvitations(initialInvitations)
  }, [initialInvitations])

  const answer = async ({ id, group }: PendingInvitation, choice: 'accept' | 'decline') => {
    setPending({ id, choice })
    try {
      const result = await (choice === 'accept' ? acceptInvitation : declineInvitation)(id)
      if (result.error) {
        showToast(result.error, 'error')
      } else {
        setInvitations((prev) => prev.filter((invitation) => invitation.id !== id))
        showToast(choice === 'accept' ? `You joined ${group.name}` : 'Invitation declined', 'success')
        router.refresh()
      }
    } catch {
      showToast('That did not go through. Please try again.', 'error')
    } finally {
      setPending(null)
    }
  }

  if (invitations.length === 0) return null

  return (
    <section aria-labelledby="invitations" className="rounded-panel bg-surface p-5 sm:p-8">
      <h2 id="invitations" className="text-2xl font-bold tracking-tight">
        {invitations.length === 1 ? 'You are invited to a group' : 'You are invited to groups'}
      </h2>
      <ul className="mt-2 divide-y divide-rule">
        {invitations.map((invitation) => (
          <li key={invitation.id} className="flex flex-col gap-3 py-4 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h3 className="text-lg font-bold break-words">{invitation.group.name}</h3>
              {invitation.group.target_objective && <p className="break-words">{invitation.group.target_objective}</p>}
              <p className="mt-1 text-sm text-ink-muted">
                From {invitation.inviter.full_name || 'a member'},{' '}
                {new Date(invitation.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              {(['accept', 'decline'] as const).map((choice) => (
                <Button
                  key={choice}
                  variant={choice === 'accept' ? 'primary' : 'secondary'}
                  className="flex-1 sm:flex-none"
                  aria-label={`${choice === 'accept' ? 'Accept' : 'Decline'} invitation to ${invitation.group.name}`}
                  disabled={pending !== null}
                  pendingLabel={pending?.id === invitation.id && pending.choice === choice && 'Saving…'}
                  onClick={() => answer(invitation, choice)}
                >
                  {choice === 'accept' ? 'Accept' : 'Decline'}
                </Button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
