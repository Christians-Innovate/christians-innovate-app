'use client'

import Link from 'next/link'
import { useRef, useState, type FormEvent } from 'react'
import Button, { buttonClasses } from '@/components/Button/Button'
import Message from '@/components/Message/Message'
import TextField from '@/components/TextField/TextField'
import { createGroup } from '../actions'

export function CreateGroupForm() {
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  // Synchronous guard: state updates are async, so rapid taps (common on mobile)
  // can queue multiple submissions before the button re-renders as disabled.
  const submittingRef = useRef(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Use onSubmit (not a form action) so the disabled state renders immediately;
    // state updates inside a form action transition aren't committed until it finishes.
    event.preventDefault()
    if (submittingRef.current) return
    submittingRef.current = true

    const formData = new FormData(event.currentTarget)

    setError(null)
    setIsSubmitting(true)

    try {
      const result = await createGroup(formData)

      // Handle validation/auth errors returned as an object instead of thrown
      if (result && typeof result === 'object' && 'error' in result && result.error) {
        setError(result.error as string)
        submittingRef.current = false
        setIsSubmitting(false)
      }
      // On success the action redirects; keep the form locked so it can't be resubmitted
    } catch (err) {
      setError((err instanceof Error && err.message) || 'Failed to create group')
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && <Message>{error}</Message>}
      <TextField label="Group name" name="name" required disabled={isSubmitting} placeholder="Tuesday Founders" />
      <TextField
        label="What are you working towards?"
        name="target_objective"
        multiline
        rows={4}
        required
        disabled={isSubmitting}
        placeholder="Launch our businesses by the summer"
        hint="Everyone in the group sees this, and so do people looking for a group to join."
      />
      <p className="text-ink-muted">You can invite people once the group is made, and you can be in more than one group.</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button type="submit" pendingLabel={isSubmitting && 'Creating...'}>Create Group</Button>
        <Link href="/accountability" className={buttonClasses('quiet')}>Cancel</Link>
      </div>
    </form>
  )
}
