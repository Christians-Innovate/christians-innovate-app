import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { AdminHeader } from '../../admin-header'
import { ExternalContactsPanel } from './external-contacts-panel'

export default async function MailingListPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: userRole } = await supabase
    .from('user_roles')
    .select('is_admin')
    .eq('user_id', user.id)
    .single()

  if (!userRole?.is_admin) redirect('/dashboard')

  // Fetch external contacts
  const { data: externalContacts } = await supabase
    .from('external_contacts')
    .select('*')
    .order('created_at', { ascending: false })

  // Fetch app member count
  const { count: appMemberCount } = await supabase
    .from('user_profiles')
    .select('*', { count: 'exact', head: true })

  return (
    <div className="space-y-6">
      <AdminHeader
        back={{ href: '/admin/email', label: 'Email' }}
        title="Mailing list"
        intro="People outside the app who get meeting reminders, and everyone synced to Resend."
      />
      <ExternalContactsPanel
        contacts={externalContacts ?? []}
        appMemberCount={appMemberCount ?? 0}
      />
    </div>
  )
}
