import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { AdminHeader } from '../admin-header'

const SECTIONS = [
  { href: '/admin/email/broadcast', title: 'Send a broadcast', description: 'Email members using a template or your own words' },
  { href: '/admin/inbox', title: 'Inbox', description: 'Read and reply to messages' },
  { href: '/admin/email/templates', title: 'Templates', description: 'Write and preview reusable emails' },
  { href: '/admin/email/scheduled-jobs', title: 'Scheduled emails', description: 'Choose what is sent automatically, and when' },
  { href: '/admin/email/mailing-list', title: 'Mailing list', description: 'Manage outside contacts and sync everyone to Resend' },
  { href: '/admin/email/logs', title: 'Logs', description: 'See every email the app has sent' },
]

export default async function EmailHomePage() {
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

  // Get quick stats
  const { count: templateCount } = await supabase
    .from('email_templates')
    .select('*', { count: 'exact', head: true })

  const { count: sentCount } = await supabase
    .from('email_logs')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'sent')

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Email"
        intro={`${templateCount || 0} templates and ${sentCount || 0} emails sent so far.`}
      />

      <ul className="divide-y divide-rule overflow-hidden rounded-panel bg-surface">
        {SECTIONS.map(({ href, title, description }) => (
          <li key={href}>
            <Link
              href={href}
              className="block px-5 py-4 hover:bg-accent-wash focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent sm:px-8 sm:py-5"
            >
              <h2 className="text-xl font-bold text-accent">{title}</h2>
              <p className="mt-0.5 text-ink-muted">{description}</p>
            </Link>
          </li>
        ))}
      </ul>

      <section className="rounded-panel bg-accent-wash p-5 sm:p-8">
        <h2 className="text-xl font-bold">Sent without you</h2>
        <p className="mt-1">
          Daily reading reminders, meeting reminders and the weekly digest follow Scheduled emails. The welcome email
          goes out as soon as someone signs up.
        </p>
      </section>
    </div>
  )
}
