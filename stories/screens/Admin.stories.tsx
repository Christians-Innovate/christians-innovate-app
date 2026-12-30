import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { AdminNav } from '@/app/admin/admin-nav'
import { OverallStatsCards, PlanStatsCard } from '@/app/admin/dashboard/stats-cards'
import { BroadcastForm } from '@/app/admin/email/broadcast/broadcast-form'
import { EmailLogsList } from '@/app/admin/email/logs/email-logs-list'
import { ExternalContactsPanel } from '@/app/admin/email/mailing-list/external-contacts-panel'
import ScheduledJobsList from '@/app/admin/email/scheduled-jobs/scheduled-jobs-list'
import { TemplateForm } from '@/app/admin/email/templates/template-form'
import { TemplateList } from '@/app/admin/email/templates/template-list'
import InboxClient from '@/app/admin/inbox/inbox-client'
import { AttendeesModal } from '@/app/admin/meetings/attendees-modal'
import { CreateMeetingForm } from '@/app/admin/meetings/create-meeting-form'
import { MeetingList } from '@/app/admin/meetings/meeting-list'
import { MemberList } from '@/app/admin/members/member-list'
import { CreateDayForm } from '@/app/admin/plans/[id]/create-day-form'
import { DayList } from '@/app/admin/plans/[id]/day-list'
import { CreatePlanForm } from '@/app/admin/plans/create-plan-form'
import { PlanList } from '@/app/admin/plans/plan-list'
import { AnnouncementBar } from '@/app/announcement-bar'
import type { EmailTemplate } from '@/utils/email/types'
import { PLAN_DAYS } from '../sample-data'

const meta: Meta = {
  title: 'Screens/Admin',
  parameters: { layout: 'fullscreen', nextjs: { navigation: { pathname: '/admin/dashboard' } } },
  decorators: [
    (Story) => (
      <>
        <AdminNav />
        <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-8">
          <Story />
        </main>
      </>
    ),
  ],
}
export default meta

const now = new Date().toISOString()
const template: EmailTemplate = {
  id: '1',
  template_key: 'daily_reading',
  name: 'Daily reading',
  subject: 'Today: {{day.scripture}}',
  body_html: '<h2>Good morning</h2><p>Today we are reading {{day.scripture}}.</p>',
  body_text: null,
  variables: ['day.scripture'],
  description: 'Sent every morning',
  is_active: true,
  created_at: now,
  updated_at: now,
}
const sender = {
  id: '1',
  email_address: 'hello@example.com',
  display_name: 'Christians Innovate',
  purpose: 'noreply',
  is_active: true,
  created_at: now,
}
const meeting = {
  id: '1',
  title: 'Monthly gathering',
  description: 'Stories from three founders',
  zoom_link: 'https://example.com',
  meeting_date: now,
  is_active: true,
  created_at: now,
  attendance_count: 1,
  attendees: [
    { user_id: '1', attended_at: now, user_profiles: { full_name: 'Sample Member', email: 'name@example.com', avatar_url: null } },
  ],
}

export const Dashboard: StoryObj = {
  render: () => (
    <>
      <OverallStatsCards totalUniqueSubscribers={48} totalPlans={2} recentCompletions={211} />
      <PlanStatsCard
        stats={{
          id: '1',
          title: 'Bible in a Year',
          description: 'Old and New Testament together',
          total_subscribers: 48,
          total_days: 365,
          active_readers: 31,
          up_to_date_count: 19,
          average_completion_rate: 62,
        }}
      />
    </>
  ),
}
export const Plans: StoryObj = {
  render: () => (
    <>
      <CreatePlanForm />
      <PlanList
        plans={[
          { id: '1', title: 'Bible in a Year', description: 'Old and New Testament together', created_at: now, is_default: true },
          { id: '2', title: 'Psalms', description: null, created_at: now, is_default: false },
        ]}
      />
    </>
  ),
}
export const PlanDays: StoryObj = {
  render: () => (
    <>
      <CreateDayForm planId="1" />
      <DayList planId="1" days={PLAN_DAYS.slice(0, 3).map((day) => ({ ...day, plan_id: '1' }))} />
    </>
  ),
}
export const Meetings: StoryObj = {
  render: () => (
    <>
      <AnnouncementBar meeting={meeting} userId="1" />
      <CreateMeetingForm />
      <MeetingList meetings={[meeting]} />
    </>
  ),
}
export const Attendees: StoryObj = {
  render: () => (
    <AttendeesModal meetingId="1" meetingTitle="Monthly gathering" attendees={meeting.attendees} onClose={() => {}} />
  ),
}
export const Members: StoryObj = {
  render: () => (
    <MemberList
      members={['Sample Member', 'Sample Builder'].map((full_name, index) => ({
        user_id: String(index),
        full_name,
        email: 'name@example.com',
        avatar_url: null,
        created_at: now,
        ci_updates: true,
        bible_year: index === 0,
        skill_share: true,
        referral: 'A friend at church',
        reading_plan_updates: true,
        user_roles: [{ is_admin: index === 0 }],
      }))}
    />
  ),
}
export const Inbox: StoryObj = {
  render: () => (
    <InboxClient
      userName="Sample Member"
      senderAddresses={[sender]}
      messages={[
        {
          id: '1',
          from_email: 'name@example.com',
          from_name: 'Sample Reader',
          to_email: 'hello@example.com',
          reply_to: null,
          subject: 'Joining a group',
          body_html: null,
          body_text: 'How do I join an accountability group?',
          headers: {},
          attachments: [],
          is_read: false,
          assigned_to: null,
          replied_at: null,
          replied_by: null,
          received_at: now,
        },
      ]}
    />
  ),
}
export const Broadcast: StoryObj = {
  render: () => <BroadcastForm templates={[template]} senderAddresses={[sender]} />,
}
export const EmailTemplates: StoryObj = { render: () => <TemplateList templates={[template]} /> }
export const EditTemplate: StoryObj = {
  render: () => <TemplateForm template={template} action={async () => ({ success: true })} />,
}
export const ScheduledJobs: StoryObj = {
  render: () => (
    <ScheduledJobsList
      templates={[template]}
      jobs={[
        {
          id: '1',
          name: 'Daily reading',
          description: 'Morning email',
          template_key: 'daily_reading',
          schedule_type: 'daily',
          cron_expression: null,
          timezone: 'America/New_York',
          hour: 6,
          minute: 0,
          day_of_week: null,
          day_of_month: null,
          is_active: true,
          recipient_filter: 'all',
          custom_variables: {},
          last_run_at: now,
          next_run_at: now,
          created_at: now,
          updated_at: now,
        },
      ]}
    />
  ),
}
export const EmailLogs: StoryObj = {
  render: () => (
    <EmailLogsList
      logs={(['sent', 'failed'] as const).map((status) => ({
        id: status,
        user_id: null,
        recipient_email: 'name@example.com',
        template_key: 'daily_reading',
        subject: 'Today: John 14',
        status,
        resend_id: null,
        error_message: status === 'failed' ? 'Address not found' : null,
        body_html: null,
        body_text: 'Good morning',
        metadata: {},
        sent_at: now,
      }))}
    />
  ),
}
export const MailingList: StoryObj = {
  render: () => (
    <ExternalContactsPanel
      appMemberCount={48}
      contacts={[
        {
          id: '1',
          email: 'name@example.com',
          first_name: 'Sample',
          last_name: 'Reader',
          is_unsubscribed: false,
          resend_contact_id: '1',
          last_synced_at: now,
          notes: null,
          created_at: now,
        },
      ]}
    />
  ),
}
