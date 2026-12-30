'use client'

import { useState } from 'react'
import { Loader2, CheckCircle } from 'lucide-react'
import { unsubscribeFromEmails } from './actions'

interface UnsubscribeFormProps {
  userId: string
  email: string
  currentlyUnsubscribed: boolean
  userName: string | null
}

export function UnsubscribeForm({
  userId,
  email,
  currentlyUnsubscribed,
  userName,
}: UnsubscribeFormProps) {
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(currentlyUnsubscribed)
  const [error, setError] = useState<string | null>(null)

  async function handleUnsubscribe() {
    setLoading(true)
    setError(null)

    const result = await unsubscribeFromEmails(userId)

    if (result.error) {
      setError(result.error)
    } else {
      setSuccess(true)
    }

    setLoading(false)
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-page px-4">
        <div className="max-w-md w-full bg-surface rounded-panel border-success/40 p-8 text-center">
          <div className="w-16 h-16 bg-success-wash rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-success" />
          </div>
          <h1 className="font-title text-4xl tracking-tighter font-extrabold text-ink mb-2">
            Successfully Unsubscribed
          </h1>
          <p className="text-ink-muted mb-6">
            You have been unsubscribed from all email notifications from Christians
            Innovate. You won't receive any more emails from us.
          </p>
          <div className="space-y-3">
            <a
              href="/settings"
              className="block w-full px-6 py-3 bg-accent text-white rounded-control hover:bg-accent-hover transition font-semibold"
            >
              Update Email Preferences
            </a>
            <a
              href="/dashboard"
              className="block w-full px-6 py-3 bg-accent-wash text-ink rounded-control hover:bg-rule transition font-medium"
            >
              Return to Dashboard
            </a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-page px-4">
      <div className="max-w-md w-full bg-surface rounded-panel p-8">
        <div className="text-center mb-6">
          <h1 className="font-title text-4xl tracking-tighter font-extrabold text-ink mb-2">
            Unsubscribe from Emails
          </h1>
          {userName && (
            <p className="text-ink-muted mb-2">Hello, {userName}!</p>
          )}
          <p className="text-ink-muted">
            We're sorry to see you go. Unsubscribing will stop all emails from
            Christians Innovate, including:
          </p>
        </div>

        <ul className="mb-6 list-disc space-y-1 pl-5">
          <li>Daily Bible reading reminders</li>
          <li>Meeting reminders and announcements</li>
          <li>Weekly community digests</li>
          <li>Important community updates</li>
        </ul>

        <div className="bg-accent-wash border border-rule rounded-control p-4 mb-6">
          <p className="text-sm text-accent-hover">
            <strong>Note:</strong> You can re-enable email notifications at any
            time from your account settings.
          </p>
        </div>

        {error && (
          <div className="p-4 bg-danger-wash border border-danger/40 rounded-control text-danger text-sm mb-6">
            {error}
          </div>
        )}

        <div className="space-y-3">
          <button
            onClick={handleUnsubscribe}
            disabled={loading}
            className="w-full px-6 py-3 bg-danger text-white rounded-control hover:opacity-90 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Unsubscribing...
              </>
            ) : (
              'Unsubscribe from All Emails'
            )}
          </button>

          <a
            href="/settings"
            className="block w-full px-6 py-3 bg-accent-wash text-ink rounded-control hover:bg-rule transition font-medium text-center"
          >
            Manage Email Preferences Instead
          </a>
        </div>
      </div>
    </div>
  )
}
