'use client'

import { createGroup } from '../actions'
import { useRef, useState, type FormEvent } from 'react'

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
    } catch (err: any) {
      setError(err?.message || 'Failed to create group')
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-danger-wash border border-danger/40 text-danger px-4 py-3 rounded-control">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="name" className="block text-sm font-medium text-ink mb-2">
          Group Name *
        </label>
        <input
          type="text"
          id="name"
          name="name"
          required
          disabled={isSubmitting}
          placeholder="e.g., Morning Warriors, Business Builders"
          className="w-full px-4 py-2 border border-rule-strong rounded-control focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-50"
        />
      </div>

      <div>
        <label htmlFor="target_objective" className="block text-sm font-medium text-ink mb-2">
          Target Objective *
        </label>
        <textarea
          id="target_objective"
          name="target_objective"
          required
          disabled={isSubmitting}
          rows={4}
          placeholder="What is your group working towards? (e.g., Launch our businesses by Q3, Build consistent spiritual habits, Complete certification programs)"
          className="w-full px-4 py-2 border border-rule-strong rounded-control focus-visible:outline-2 focus-visible:outline-accent resize-none disabled:opacity-50"
        />
        <p className="text-sm text-ink-muted mt-1">This shared goal will guide your group's commitments and check-ins</p>
      </div>

      <div className="bg-accent-wash border border-rule rounded-control p-4">
        <h3 className="text-sm font-semibold text-ink mb-2">Group Guidelines</h3>
        <ul className="text-sm text-ink-muted space-y-1">
          <li>• You can belong to multiple accountability groups at once</li>
          <li>• As the creator, you can invite members from the directory</li>
          <li>• All members can add commitments and schedule meetings</li>
          <li>• You can leave the group at any time</li>
        </ul>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 px-4 py-2 bg-accent text-white rounded-control hover:bg-accent-hover font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Creating...' : 'Create Group'}
        </button>
        <a
          href="/accountability"
          className="px-4 py-2 bg-rule text-ink rounded-control hover:bg-rule font-medium"
        >
          Cancel
        </a>
      </div>
    </form>
  )
}
