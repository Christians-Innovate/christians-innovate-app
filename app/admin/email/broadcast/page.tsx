import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { BroadcastForm } from './broadcast-form'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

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
    <div className="max-w-4xl">
      {/* Breadcrumb */}
      <Link
        href="/admin/email"
        className="inline-flex items-center gap-2 text-sm text-ink-muted hover:text-accent-hover transition mb-4"
      >
        <ChevronLeft className="w-4 h-4" />
        Back to Email Dashboard
      </Link>

      <div className="mb-8">
        <h1 className="font-title text-4xl tracking-tighter font-extrabold text-ink">Send Broadcast Email</h1>
        <p className="mt-2 text-ink-muted">
          Send an email to members using a template or compose a custom message
        </p>
      </div>

      <BroadcastForm templates={templates || []} senderAddresses={senderAddresses || []} />
    </div>
  )
}
