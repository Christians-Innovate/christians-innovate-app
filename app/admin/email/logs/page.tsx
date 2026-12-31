import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { AdminHeader } from '../../admin-header'
import { EmailLogsList } from './email-logs-list'

export default async function EmailLogsPage() {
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

  // Fetch email logs (most recent first)
  const { data: logs } = await supabase
    .from('email_logs')
    .select('*')
    .order('sent_at', { ascending: false })
    .limit(100)

  return (
    <div className="space-y-6">
      <AdminHeader
        back={{ href: '/admin/email', label: 'Email' }}
        title="Email logs"
        intro="The last 100 emails the app sent. Choose one to read it."
      />
      <EmailLogsList logs={logs || []} />
    </div>
  )
}
