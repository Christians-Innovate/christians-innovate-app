'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import AuthScreen from '@/components/AuthScreen/AuthScreen'
import Button, { buttonClasses } from '@/components/Button/Button'
import Message from '@/components/Message/Message'
import PasswordField from '@/components/PasswordField/PasswordField'
import { isStrongPassword } from '@/utils/password-rules'
import { createClient } from '@/utils/supabase/client'
import { resetPassword } from './actions'

/**
 * Where a password reset email lands. The link carries its sign-in after the `#`, which only the
 * browser can read, so that has to be turned into a session before the password can be changed.
 */
export function ResetPasswordForm({ signedInEmail }: { signedInEmail: string | null }) {
  const [status, setStatus] = useState<'checking' | 'ready' | 'expired'>('checking')
  const [email, setEmail] = useState(signedInEmail)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const opened = useRef(false)

  useEffect(() => {
    // The link works once, and React runs effects twice in development.
    if (opened.current) return
    opened.current = true

    async function openLink() {
      const link = new URLSearchParams(window.location.hash.slice(1))
      const access_token = link.get('access_token')
      const refresh_token = link.get('refresh_token')
      const fromEmail = link.has('error') || link.has('error_code') || !!access_token

      if (!fromEmail) {
        setStatus(signedInEmail ? 'ready' : 'expired')
        return
      }
      // Keep the sign-in out of the address bar and the history.
      window.history.replaceState(null, '', window.location.pathname)

      if (!access_token || !refresh_token || link.get('type') !== 'recovery') {
        setStatus('expired')
        return
      }
      try {
        const { data, error: sessionError } = await createClient().auth.setSession({ access_token, refresh_token })
        setEmail(data.user?.email ?? null)
        setStatus(sessionError ? 'expired' : 'ready')
      } catch {
        setStatus('expired')
      }
    }
    void openLink()
  }, [signedInEmail])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const formData = new FormData(e.currentTarget)
    try {
      const result = await resetPassword(formData)
      // On success the action has already moved on to the login page.
      if (result?.error) setError(result.error)
    } catch {
      setError('We could not save your password. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  if (status === 'checking') {
    return (
      <AuthScreen title="Set a new password">
        <p role="status" className="text-ink-muted">Checking your link…</p>
      </AuthScreen>
    )
  }

  if (status === 'expired') {
    return (
      <AuthScreen
        title="This link no longer works"
        intro="Reset links work once and only for a short time. Ask for a new one and use the latest email."
      >
        <Link href="/forgot-password" className={`${buttonClasses()} mb-2 w-full`}>Send a new link</Link>
        <Link href="/login" className={`${buttonClasses('quiet')} w-full`}>Back to login</Link>
      </AuthScreen>
    )
  }

  const mismatch = confirmPassword.length > 0 && password !== confirmPassword
  return (
    <AuthScreen
      title="Set a new password"
      intro={email && <>For <strong className="break-words text-ink">{email}</strong></>}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Message>{error}</Message>}
        {/* Tells password managers which account to update. */}
        <input type="text" name="username" autoComplete="username" value={email ?? ''} readOnly hidden />
        <PasswordField
          label="New password"
          name="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          showRules
          required
        />
        <PasswordField
          label="Repeat new password"
          name="confirm_password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={mismatch ? 'The two passwords do not match.' : null}
          required
        />
        <Button
          type="submit"
          className="w-full"
          disabled={!isStrongPassword(password) || password !== confirmPassword}
          pendingLabel={loading && 'Saving…'}
        >
          Save new password
        </Button>
      </form>
    </AuthScreen>
  )
}
