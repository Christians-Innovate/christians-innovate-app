'use client'

import { useState } from 'react'
import { acceptMessageRequest, declineMessageRequest } from '@/app/messages/actions'
import Button from '../Button/Button'
import Message from '../Message/Message'

interface MessageRequestBannerProps {
  conversationId: string
  isRequester: boolean
  otherUserName: string
  onAccepted: () => void
}

export function MessageRequestBanner({ conversationId, isRequester, otherUserName, onAccepted }: MessageRequestBannerProps) {
  const [pending, setPending] = useState<'accept' | 'decline' | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function answer(choice: 'accept' | 'decline') {
    setPending(choice)
    setError(null)
    try {
      const result = await (choice === 'accept' ? acceptMessageRequest : declineMessageRequest)(conversationId)
      if (result && 'error' in result && result.error) setError(result.error)
      else if (choice === 'accept') onAccepted()
    } finally {
      setPending(null)
    }
  }

  return (
    <section className="mx-auto my-4 max-w-md rounded-panel bg-surface p-6 text-center">
      <h2 className="text-xl font-bold text-balance break-words">
        {isRequester ? `You asked to connect with ${otherUserName}` : `${otherUserName} wants to connect`}
      </h2>
      <p className="mt-2 text-ink-muted">
        {isRequester
          ? 'We will let you know when they accept. Then you can message each other.'
          : 'Accept to start messaging each other.'}
      </p>
      {error && <Message className="mt-4">{error}</Message>}
      <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
        {!isRequester && (
          <Button onClick={() => answer('accept')} disabled={!!pending} pendingLabel={pending === 'accept' && 'Accepting…'}>
            Accept
          </Button>
        )}
        <Button
          variant="secondary"
          onClick={() => answer('decline')}
          disabled={!!pending}
          pendingLabel={pending === 'decline' && (isRequester ? 'Cancelling…' : 'Declining…')}
        >
          {isRequester ? 'Cancel request' : 'Decline'}
        </Button>
      </div>
    </section>
  )
}
