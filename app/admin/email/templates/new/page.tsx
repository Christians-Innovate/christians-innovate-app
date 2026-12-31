import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { AdminHeader } from '../../../admin-header'
import { TemplateForm } from '../template-form'
import { createTemplate } from '../actions'

export default async function NewTemplatePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: userRole } = await supabase
    .from('user_roles')
    .select('is_admin')
    .eq('user_id', user.id)
    .single()

  if (!userRole?.is_admin) {
    redirect('/dashboard')
  }

  return (
    <div className="space-y-6">
      <AdminHeader
        back={{ href: '/admin/email/templates', label: 'Templates' }}
        title="New template"
        intro="Build it from blocks, or paste your own HTML."
      />
      <TemplateForm action={createTemplate} />
    </div>
  )
}
