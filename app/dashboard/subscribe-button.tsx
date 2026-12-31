'use client'

import { useState } from 'react'
import Message from '@/components/Message/Message'
import SubmitButton from '@/components/SubmitButton/SubmitButton'
import { subscribeToPlan } from './actions'

export function SubscribeButton({ planId }: { planId: string }) {
  const [error, setError] = useState<string | null>(null)

  async function handleSubscribe() {
    setError(null)
    const result = await subscribeToPlan(planId)
    if (result?.error) setError(result.error)
  }

  return (
    <form action={handleSubscribe} className="space-y-3">
      <SubmitButton pendingLabel="Starting">Start this plan</SubmitButton>
      {error && <Message>{error}</Message>}
    </form>
  )
}
