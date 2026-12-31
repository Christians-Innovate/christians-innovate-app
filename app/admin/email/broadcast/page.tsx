import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { AdminHeader } from '../../admin-header'
import { BroadcastForm } from './broadcast-form'

export default async function BroadcastPage() {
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

  // Fetch all active email templates
  const { data: templates } = await supabase
    .from('email_templates')
    .select('*')
    .eq('is_active', true)
    .order('name')

  // Fetch active sender addresses
  const { data: senderAddresses } = await supabase
    .from('sender_addresses')
    .select('*')
    .eq('is_active', true)
    .order('email_address')

  return (
    <div className="space-y-6">
      <AdminHeader
        back={{ href: '/admin/email', label: 'Email' }}
        title="Send a broadcast"
        intro="Email many members at once, from a template or in your own words."
      />
      <BroadcastForm templates={templates || []} senderAddresses={senderAddresses || []} />
    </div>
  )
}
