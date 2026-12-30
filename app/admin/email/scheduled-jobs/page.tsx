import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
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
      <div className="p-8">
        <div className="bg-danger-wash border border-danger/40 rounded-control p-4 text-danger">
          Error loading data: {jobsResult.error || templatesResult.error}
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      {/* Breadcrumb */}
      <Link
        href="/admin/email"
        className="inline-flex items-center gap-2 text-accent hover:text-accent-hover mb-6 transition"
      >
        <ChevronLeft className="w-4 h-4" />
        Back to Email Dashboard
      </Link>

      <div className="mb-8">
        <h1 className="font-title text-4xl tracking-tighter font-extrabold text-ink mb-2">
          Scheduled Jobs
        </h1>
        <p className="text-ink-muted">
          Manage automated email schedules with timezone control and custom templates
        </p>
      </div>

      <ScheduledJobsList
        jobs={jobsResult.jobs || []}
        templates={templatesResult.templates || []}
      />
    </div>
  )
}
