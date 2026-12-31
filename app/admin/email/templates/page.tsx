import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { AdminHeader } from '../../admin-header'
import { TemplateList } from './template-list'

export default async function EmailTemplatesPage() {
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

  // Fetch all email templates
  const { data: templates } = await supabase
    .from('email_templates')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <AdminHeader
        back={{ href: '/admin/email', label: 'Email' }}
        title="Templates"
        intro="Emails you can reuse. The app also sends some of them by itself."
      />
      <TemplateList templates={templates || []} />
    </div>
  )
}
