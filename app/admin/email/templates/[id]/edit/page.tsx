import { createClient } from '@/utils/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { AdminHeader } from '../../../../admin-header'
import { TemplateForm } from '../../template-form'
import { updateTemplate } from '../../actions'

interface EditTemplatePageProps {
  params: Promise<{ id: string }>
}

export default async function EditTemplatePage({ params }: EditTemplatePageProps) {
  const { id } = await params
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

  const { data: template } = await supabase
    .from('email_templates')
    .select('*')
    .eq('id', id)
    .single()

  if (!template) {
    notFound()
  }

  return (
    <div className="space-y-6">
      <AdminHeader
        back={{ href: '/admin/email/templates', label: 'Templates' }}
        title={template.name}
        intro={`The app knows this template as ${template.template_key}.`}
      />
      <TemplateForm template={template} action={updateTemplate} />
    </div>
  )
}
