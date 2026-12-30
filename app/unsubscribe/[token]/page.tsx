import Link from 'next/link'
import AuthScreen from '@/components/AuthScreen/AuthScreen'
import { buttonClasses } from '@/components/Button/Button'
import { verifyAnyUnsubscribeToken } from '@/utils/email/tokens'
import { createServiceClient } from '@/utils/supabase/server'
import { UnsubscribeForm } from './unsubscribe-form'

interface UnsubscribePageProps {
  params: Promise<{ token: string }>
}

export default async function UnsubscribePage({ params }: UnsubscribePageProps) {
  const { token } = await params
  const payload = verifyAnyUnsubscribeToken(token)

  if (!payload) {
    return (
      <AuthScreen
        title="This link no longer works"
        intro="Use the unsubscribe link in our latest email, or log in and change your email settings."
      >
        <Link href="/settings" className={`${buttonClasses()} w-full`}>Open settings</Link>
      </AuthScreen>
    )
  }

  // Most people arrive signed out. The signed link has already proved whose emails these are.
  const supabase = createServiceClient()

  if ('type' in payload) {
    const { data: contact } = await supabase
      .from('external_contacts')
      .select('is_unsubscribed')
      .eq('email', payload.email)
      .maybeSingle()

    return (
      <UnsubscribeForm token={token} email={payload.email} currentlyUnsubscribed={contact?.is_unsubscribed ?? false} />
    )
  }

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('email_notifications_enabled')
    .eq('user_id', payload.userId)
    .maybeSingle()

  if (!profile) {
    return <AuthScreen title="We could not find your account" intro="It may have been removed, in which case our emails have stopped." />
  }

  return (
    <UnsubscribeForm
      token={token}
      email={payload.email}
      isMember
      currentlyUnsubscribed={profile.email_notifications_enabled === false}
    />
  )
}
