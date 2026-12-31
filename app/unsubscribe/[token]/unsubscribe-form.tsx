'use client'

import { useState } from 'react'
import Link from 'next/link'
import AuthScreen from '@/components/AuthScreen/AuthScreen'
import Button, { buttonClasses } from '@/components/Button/Button'
import Message from '@/components/Message/Message'
import { unsubscribeExternalContact, unsubscribeFromEmails } from './actions'

interface UnsubscribeFormProps {
  /** The signed part of the link, which proves whose emails to stop. */
  token: string
  email: string
  /** Members can choose which emails they get. Mailing list contacts only have all or nothing. */
  isMember?: boolean
  currentlyUnsubscribed: boolean
}

export function UnsubscribeForm({ token, email, isMember = false, currentlyUnsubscribed }: UnsubscribeFormProps) {
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(currentlyUnsubscribed)
  const [error, setError] = useState<string | null>(null)

  async function handleUnsubscribe() {
    setLoading(true)
    setError(null)
    try {
      const result = await (isMember ? unsubscribeFromEmails : unsubscribeExternalContact)(token)
      if (result.error) setError(result.error)
      else setDone(true)
    } catch {
      setError('We could not unsubscribe you. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  const address = <strong className="break-words text-ink">{email}</strong>

  if (done) {
    return (
      <AuthScreen title="You are unsubscribed" intro={<>We will not send any more emails to {address}.</>}>
        {isMember ? (
          <Link href="/settings" className={`${buttonClasses('secondary')} w-full`}>Change email settings</Link>
        ) : (
          <Link href="/signup" className={`${buttonClasses('secondary')} w-full`}>Join Christians Innovate</Link>
        )}
      </AuthScreen>
    )
  }

  return (
    <AuthScreen
      title="Stop our emails?"
      intro={
        isMember
          ? <>This stops every email to {address}: daily readings, meeting reminders, the weekly digest and community updates.</>
          : <>This removes {address} from our mailing list.</>
      }
    >
      <div className="space-y-2">
        {error && <Message>{error}</Message>}
        <Button className="w-full" onClick={handleUnsubscribe} pendingLabel={loading && 'Unsubscribing…'}>
          Unsubscribe
        </Button>
        {isMember && (
          <Link href="/settings" className={`${buttonClasses('quiet')} w-full`}>Choose which emails I get</Link>
        )}
      </div>
    </AuthScreen>
  )
}
