import { redirect } from 'next/navigation'
import Message from '@/components/Message/Message'
import { AdminHeader } from '../admin-header'
import { createClient } from '@/utils/supabase/server'
import { getInboxMessages, getSenderAddresses } from './actions'
import InboxClient from './inbox-client'

export default async function InboxPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Check if user is admin
  const { data: userRole } = await supabase
    .from('user_roles')
    .select('is_admin')
    .eq('user_id', user.id)
    .single()

  if (!userRole?.is_admin) {
    redirect('/dashboard')
  }

  const messagesResult = await getInboxMessages()
  const addressesResult = await getSenderAddresses()

  // Get user profile for personal email
  const { data: userProfile } = await supabase
    .from('user_profiles')
    .select('full_name, email')
    .eq('user_id', user.id)
    .single()

  if (messagesResult.error || addressesResult.error) {
    return (
      <Message>We couldn&apos;t load this page. {messagesResult.error || addressesResult.error}</Message>
    )
  }

  return (
    <div className="space-y-6">
      <AdminHeader
        back={{ href: '/admin/email', label: 'Email' }}
        title="Inbox"
        intro="Read and answer email sent to the community."
      />
      <InboxClient
        messages={messagesResult.messages || []}
        senderAddresses={addressesResult.addresses || []}
        userName={userProfile?.full_name || ''}
      />
    </div>
  )
}
