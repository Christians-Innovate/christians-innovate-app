'use client'

import { useState, type FormEvent } from 'react'
import { unstable_rethrow } from 'next/navigation'

/**
 * Sends a form to a server action and keeps what was typed if it fails. (`<form action>` empties the
 * form after every try, including the ones that went wrong.)
 */
export function useSaveForm(
  save: (data: FormData) => Promise<{ error?: string | null } | void | undefined>,
  onSaved: (form: HTMLFormElement) => void,
) {
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    setError(null)
    setIsSaving(true)
    try {
      const result = await save(new FormData(form))
      if (result?.error) setError(result.error)
      else onSaved(form)
    } catch (err) {
      unstable_rethrow(err)
      console.error('Saving failed:', err)
      setError("That wasn't saved. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  return { error, isSaving, handleSubmit }
}
