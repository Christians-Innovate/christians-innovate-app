import { redirect } from 'next/navigation'
import Message from '@/components/Message/Message'
import { AdminHeader } from '../../admin-header'
import { createClient } from '@/utils/supabase/server'
import { getScheduledJobs } from './actions'
import { getTemplates } from '../templates/actions'
import ScheduledJobsList from './scheduled-jobs-list'

export default async function ScheduledJobsPage() {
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

  const jobsResult = await getScheduledJobs()
  const templatesResult = await getTemplates()

  if (jobsResult.error || templatesResult.error) {
    return (
      <Message>We couldn&apos;t load this page. {jobsResult.error || templatesResult.error}</Message>
    )
  }

  return (
    <div className="space-y-6">
      <AdminHeader
        back={{ href: '/admin/email', label: 'Email' }}
        title="Scheduled emails"
        intro="What is sent automatically, to whom, and when."
      />
      <ScheduledJobsList
        jobs={jobsResult.jobs || []}
        templates={templatesResult.templates || []}
      />
    </div>
  )
}
