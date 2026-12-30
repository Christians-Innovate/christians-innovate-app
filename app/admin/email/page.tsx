import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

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

  const { count: logCount } = await supabase
    .from('email_logs')
    .select('*', { count: 'exact', head: true })

  const { count: sentCount } = await supabase
    .from('email_logs')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'sent')

  return (
    <div className="max-w-5xl">
      <div className="mb-8">
        <h1 className="font-title text-4xl tracking-tighter font-extrabold text-ink">Email Management</h1>
        <p className="mt-2 text-ink-muted">
          Manage email templates, send broadcasts, and view email logs
        </p>
      </div>

      <p className="mb-6 text-lg">
        {templateCount || 0} templates, {sentCount || 0} emails sent, {logCount || 0} in the logs.
      </p>

      <ul className="divide-y divide-rule overflow-hidden rounded-panel bg-surface">
        {SECTIONS.map(({ href, title, description }) => (
          <li key={href}>
            <Link
              href={href}
              className="block px-6 py-5 hover:bg-accent-wash focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent sm:px-8"
            >
              <h2 className="text-xl font-bold text-accent">{title}</h2>
              <p className="mt-0.5 text-ink-muted">{description}</p>
            </Link>
          </li>
        ))}
      </ul>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <div className="bg-accent-wash rounded-panel p-6">
          <h3 className="text-xl font-bold mb-3">Automated Emails</h3>
          <p className=" mb-4">
            Manage automated email schedules in the Scheduled Jobs section. Default jobs:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Daily Reading Reminders</strong>
            </li>
            <li>
              <strong>Meeting Reminders</strong>
            </li>
            <li>
              <strong>Weekly Digest</strong>
            </li>
            <li>
              <strong>Welcome Emails</strong> (instant on signup)
            </li>
          </ul>
        </div>

        <div className="bg-accent-wash rounded-panel p-6">
          <h3 className="text-xl font-bold mb-3">Admin Inbox</h3>
          <p className=" mb-4">
            Send emails using various sender addresses or custom prefixes:
          </p>
          <ul className="list-disc space-y-1 pl-5 mb-4">
            <li>
              <strong>noreply@</strong> - Automated notifications
            </li>
            <li>
              <strong>support@</strong> - User support
            </li>
            <li>
              <strong>tech@</strong> - Technical issues
            </li>
            <li>
              <strong>community@</strong> - Community updates
            </li>
            <li>
              <strong>Custom prefix</strong> - Use yourname@ with your display name
            </li>
          </ul>
          <div className="pt-3 border-t border-rule">
            <p className="text-xs text-accent">
              <strong>Receive emails:</strong> Configure webhook in Resend for{' '}
              <code className="bg-accent-wash px-1 rounded">/api/webhooks/resend-inbound</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
