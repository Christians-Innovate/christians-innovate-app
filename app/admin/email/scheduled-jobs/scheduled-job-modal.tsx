'use client'

import { useState } from 'react'
import Button from '@/components/Button/Button'
import CheckboxRow from '@/components/CheckboxRow/CheckboxRow'
import Dialog from '@/components/Dialog/Dialog'
import Message from '@/components/Message/Message'
import SelectField from '@/components/SelectField/SelectField'
import TextField from '@/components/TextField/TextField'
import { type ScheduledJob, COMMON_TIMEZONES, DAYS_OF_WEEK } from '@/utils/email/scheduled-jobs'
import type { EmailTemplate } from '@/utils/email/types'
import { useSaveForm } from '../../use-save-form'
import { createScheduledJob, updateScheduledJob } from './actions'

interface ScheduledJobModalProps {
  onClose: () => void
  job?: ScheduledJob | null
  templates: EmailTemplate[]
}

const twoDigits = (value: number) => String(value).padStart(2, '0')

/** Creates a scheduled email, or changes the one it is given. */
export default function ScheduledJobModal({ onClose, job, templates }: ScheduledJobModalProps) {
  const [scheduleType, setScheduleType] = useState(job?.schedule_type ?? 'daily')
  const { error, isSaving, handleSubmit } = useSaveForm((data) => {
    const [hour, minute] = (data.get('time') as string).split(':')
    data.set('hour', String(Number(hour)))
    data.set('minute', String(Number(minute)))
    data.set('is_active', String(data.has('is_active')))
    return job ? updateScheduledJob(job.id, data) : createScheduledJob(data)
  }, onClose)

  return (
    <Dialog
      title={job ? 'Edit scheduled email' : 'Schedule an email'}
      onClose={onClose}
      footer={
        <Button type="submit" form="job-form" pendingLabel={isSaving && 'Saving…'}>
          {job ? 'Save changes' : 'Schedule email'}
        </Button>
      }
    >
      <form id="job-form" onSubmit={handleSubmit} className="space-y-4">
        <TextField label="Name" name="name" required defaultValue={job?.name} placeholder="Daily reading reminder" />
        <TextField
          label="Description (optional)"
          name="description"
          multiline
          rows={2}
          defaultValue={job?.description ?? undefined}
        />
        <SelectField label="Template" name="template_key" required defaultValue={job?.template_key ?? ''}>
          <option value="">Choose a template</option>
          {templates.map((template) => (
            <option key={template.id} value={template.template_key}>
              {template.name}
            </option>
          ))}
        </SelectField>
        <SelectField label="Send to" name="recipient_filter" required defaultValue={job?.recipient_filter ?? 'all'}>
          <option value="all">Every member</option>
          <option value="email_enabled">Members with email turned on</option>
          <option value="ci_updates">CI updates subscribers</option>
          <option value="bible_year">Bible in a year subscribers</option>
          <option value="skill_share">Skill share subscribers</option>
        </SelectField>
        <SelectField
          label="How often"
          name="schedule_type"
          required
          value={scheduleType}
          onChange={(e) => setScheduleType(e.target.value as ScheduledJob['schedule_type'])}
        >
          <option value="daily">Every day</option>
          <option value="weekly">Every week</option>
          <option value="monthly">Every month</option>
        </SelectField>
        {scheduleType === 'weekly' && (
          <SelectField label="Day of the week" name="day_of_week" required defaultValue={job?.day_of_week ?? ''}>
            <option value="">Choose a day</option>
            {DAYS_OF_WEEK.map((day) => (
              <option key={day.value} value={day.value}>
                {day.label}
              </option>
            ))}
          </SelectField>
        )}
        {scheduleType === 'monthly' && (
          <TextField
            label="Day of the month"
            name="day_of_month"
            type="number"
            inputMode="numeric"
            min={1}
            max={31}
            required
            defaultValue={job?.day_of_month ?? undefined}
          />
        )}
        <TextField
          label="Time"
          name="time"
          type="time"
          required
          defaultValue={`${twoDigits(job?.hour ?? 8)}:${twoDigits(job?.minute ?? 0)}`}
        />
        <SelectField label="Time zone" name="timezone" required defaultValue={job?.timezone ?? 'America/New_York'}>
          {COMMON_TIMEZONES.map((zone) => (
            <option key={zone.value} value={zone.value}>
              {zone.label}
            </option>
          ))}
        </SelectField>
        <CheckboxRow
          name="is_active"
          defaultChecked={job?.is_active ?? true}
          label="Turned on"
          description="Turn it off to pause without deleting it."
        />
        {error && <Message>{error}</Message>}
      </form>
    </Dialog>
  )
}
