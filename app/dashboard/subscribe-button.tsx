'use client'

import { subscribeToPlan } from './actions'
import Button from '@/components/Button/Button'
import { useState } from 'react'
import { useFormStatus } from 'react-dom'

function SubmitButton() {
  const { pending } = useFormStatus()
  
  return (
    <Button type="submit" pendingLabel={pending && 'Starting'}>
      Start this plan
    </Button>
  )
}

export function SubscribeButton({ planId }: { planId: string }) {
  const [error, setError] = useState<string | null>(null)
  
  async function handleSubscribe(formData: FormData) {
    setError(null)
    const result = await subscribeToPlan(planId)
    
    if (result?.error) {
      setError(result.error)
    }
  }
  
  return (
    <div>
      <form action={handleSubscribe}>
        <SubmitButton />
      </form>
      {error && (
        <p className="text-sm text-danger mt-2">{error}</p>
      )}
    </div>
  )
}
