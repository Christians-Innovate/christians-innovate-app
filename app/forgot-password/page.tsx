'use client'

import { useState } from 'react'
import Link from 'next/link'
import AuthScreen from '@/components/AuthScreen/AuthScreen'
import Button, { buttonClasses } from '@/components/Button/Button'
import Message from '@/components/Message/Message'
import TextField from '@/components/TextField/TextField'
import { requestPasswordReset } from './actions'

export default function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    try {
      await requestPasswordReset(formData)
      setSentTo(String(formData.get('email')))
    } catch {
      setError('We could not send the link. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  const backToLogin = (
    <Link href="/login" className={`${buttonClasses('quiet')} w-full`}>
      Back to login
    </Link>
  )

  if (sentTo) {
    return (
      <AuthScreen
        title="Check your email"
        intro={
          <>
            If <strong className="break-words text-ink">{sentTo}</strong> has an account, a link to set a new password is
            on its way. It can take a few minutes, so check your spam folder too.
          </>
        }
      >
        <Button variant="secondary" className="mb-2 w-full" onClick={() => setSentTo(null)}>
          Use a different email
        </Button>
        {backToLogin}
      </AuthScreen>
    )
  }

  return (
    <AuthScreen title="Forgot your password?" intro="Enter your email address and we will send you a link to set a new one.">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Message>{error}</Message>}
        <TextField label="Email" name="email" type="email" autoComplete="email" inputMode="email" required />
        <Button type="submit" className="w-full" pendingLabel={loading && 'Sending link…'}>
          Send link
        </Button>
        {backToLogin}
      </form>
    </AuthScreen>
  )
}
