'use client'

import { useState } from 'react'
import Button from '@/components/Button/Button'
import { showToast } from '@/components/toast'
import { type ScheduledJob, formatNextRun, formatLastRun, DAYS_OF_WEEK } from '@/utils/email/scheduled-jobs'
import type { EmailTemplate } from '@/utils/email/types'
import { deleteScheduledJob, toggleJobStatus } from './actions'
import ScheduledJobModal from './scheduled-job-modal'

interface ScheduledJobsListProps {
  jobs: ScheduledJob[]
  templates: EmailTemplate[]
}

function describeSchedule(job: ScheduledJob) {
  const time = `${String(job.hour ?? 0).padStart(2, '0')}:${String(job.minute ?? 0).padStart(2, '0')}`
  if (job.schedule_type === 'daily') return `Every day at ${time}`
  if (job.schedule_type === 'weekly') {
    const day = DAYS_OF_WEEK.find((d) => d.value === job.day_of_week)?.label ?? 'week'
    return `Every ${day} at ${time}`
  }
  if (job.schedule_type === 'monthly') return `Day ${job.day_of_month} of every month at ${time}`
  return 'Custom schedule'
}

export default function ScheduledJobsList({ jobs, templates }: ScheduledJobsListProps) {
  const [editing, setEditing] = useState<ScheduledJob | 'new' | null>(null)
  const [busy, setBusy] = useState<string | null>(null)

  const handleDelete = async (job: ScheduledJob) => {
    if (!confirm(`Delete "${job.name}"? It will stop being sent.`)) return
    setBusy(`delete ${job.id}`)
    const result = await deleteScheduledJob(job.id)
    if (result.error) showToast(result.error, 'error')
    setBusy(null)
  }

  const handleToggle = async (job: ScheduledJob) => {
    setBusy(`toggle ${job.id}`)
    const result = await toggleJobStatus(job.id, !job.is_active)
    if (result.error) showToast(result.error, 'error')
    setBusy(null)
  }

  return (
    <div className="space-y-2 sm:space-y-4">
      <div className="px-3 pb-2 sm:px-0">
        <Button onClick={() => setEditing('new')}>Schedule an email</Button>
      </div>

      {jobs.length === 0 && (
        <p className="rounded-panel bg-surface p-5 text-ink-muted sm:p-8">Nothing is scheduled yet.</p>
      )}
      {jobs.map((job) => (
        <article key={job.id} className="rounded-panel bg-surface p-5 sm:p-8">
          <p className={job.is_active ? 'font-semibold text-success' : 'text-ink-muted'}>
            {job.is_active ? 'Turned on' : 'Paused'}
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight break-words">{job.name}</h2>
          {job.description && <p className="mt-1 text-ink-muted">{job.description}</p>}
          <dl className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ['When', describeSchedule(job)],
              ['Time zone', job.timezone],
              ['Template', templates.find((t) => t.template_key === job.template_key)?.name || job.template_key || 'None'],
              ['Sent to', job.recipient_filter.replaceAll('_', ' ')],
              ['Next', formatNextRun(job.next_run_at, job.timezone)],
              ['Last sent', formatLastRun(job.last_run_at, job.timezone)],
            ].map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-sm text-ink-muted">{label}</dt>
                <dd className="font-semibold break-words">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 -ml-3 flex flex-wrap gap-1">
            <Button variant="quiet" size="sm" onClick={() => setEditing(job)} aria-label={`Edit ${job.name}`}>
              Edit
            </Button>
            <Button
              variant="quiet"
              size="sm"
              pendingLabel={busy === `toggle ${job.id}` && 'Saving'}
              onClick={() => handleToggle(job)}
              aria-label={`${job.is_active ? 'Pause' : 'Turn on'} ${job.name}`}
            >
              {job.is_active ? 'Pause' : 'Turn on'}
            </Button>
            <Button
              variant="quiet"
              size="sm"
              pendingLabel={busy === `delete ${job.id}` && 'Deleting'}
              onClick={() => handleDelete(job)}
              aria-label={`Delete ${job.name}`}
            >
              Delete
            </Button>
          </div>
        </article>
      ))}

      {editing && (
        <ScheduledJobModal
          job={editing === 'new' ? null : editing}
          templates={templates}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}
