import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { CreateGroupForm } from '@/app/accountability/create/create-group-form'
import ForgotPasswordPage from '@/app/forgot-password/page'
import LoginPage from '@/app/login/page'
import OnboardingPage from '@/app/onboarding/page'
import OnboardingSuccess from '@/app/onboarding/success/page'
import { ResetPasswordForm } from '@/app/reset-password/reset-password-form'
import { SettingsForm } from '@/app/settings/settings-form'
import SignupPage from '@/app/signup/page'
import { UnsubscribeForm } from '@/app/unsubscribe/[token]/unsubscribe-form'
import { PendingInvitations } from '@/components/pending-invitations'
import { PendingJoinRequests } from '@/components/pending-join-requests'

const meta: Meta = { title: 'Screens/Account', parameters: { layout: 'fullscreen' } }
export default meta

const now = new Date().toISOString()
const user = { id: '1', email: 'name@example.com', user_metadata: {} } as ComponentProps<typeof SettingsForm>['user']

export const LogIn: StoryObj = {
  // The page is made on the server, so it has to finish before Storybook can draw it
  loaders: [async () => ({ page: await LoginPage({ searchParams: Promise.resolve({}) }) })],
  render: (_, { loaded }) => loaded.page,
}
export const LogInFailed: StoryObj = {
  loaders: [
    async () => ({
      page: await LoginPage({ searchParams: Promise.resolve({ error: 'That email and password do not match.' }) }),
    }),
  ],
  render: (_, { loaded }) => loaded.page,
}
export const SignUp: StoryObj = { render: () => <SignupPage /> }
export const ForgotPassword: StoryObj = { render: () => <ForgotPasswordPage /> }
export const ResetPassword: StoryObj = { render: () => <ResetPasswordForm signedInEmail="name@example.com" /> }
export const ResetLinkExpired: StoryObj = { render: () => <ResetPasswordForm signedInEmail={null} /> }
export const Onboarding: StoryObj = { render: () => <OnboardingPage /> }
export const OnboardingDone: StoryObj = {
  beforeEach: () => localStorage.setItem('onboarding_status', 'complete'),
  render: () => <OnboardingSuccess />,
}
export const Unsubscribe: StoryObj = {
  render: () => (
    <UnsubscribeForm token="sample" email="name@example.com" isMember currentlyUnsubscribed={false} />
  ),
}
export const Settings: StoryObj = {
  render: () => (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <SettingsForm
        user={user}
        profile={{
          id: '1',
          full_name: 'Sample Member',
          avatar_url: null,
          ci_updates: true,
          bible_year: true,
          skill_share: false,
          referral: null,
          skills: ['Design', 'Writing'],
          interests: ['Education'],
          looking_for_business_partner: false,
          looking_for_accountability_partner: true,
          bio: 'I design tools for small churches.',
          linkedin_url: null,
          facebook_url: null,
          twitter_url: null,
          website_url: null,
          email_notifications_enabled: true,
          daily_reminder_enabled: true,
          meeting_reminder_enabled: false,
          weekly_digest_enabled: true,
          created_at: now,
          updated_at: now,
        }}
      />
    </div>
  ),
}
export const CreateGroup: StoryObj = {
  render: () => (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <CreateGroupForm />
    </div>
  ),
}
export const GroupInvitations: StoryObj = {
  render: () => (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8">
      <PendingInvitations
        invitations={[
          {
            id: '1',
            group_id: '1',
            invited_by: '2',
            status: 'pending',
            created_at: now,
            group: { name: 'Tuesday Founders', target_objective: 'Ship one thing each month' },
            inviter: { full_name: 'Sample Builder', avatar_url: null },
          },
        ]}
      />
      <PendingJoinRequests
        groupName="Tuesday Founders"
        requests={[
          {
            id: '1',
            requester_id: '3',
            created_at: now,
            message: 'I would love to join you on Tuesdays.',
            requester: { full_name: 'Sample Reader', avatar_url: null },
          },
        ]}
      />
    </div>
  ),
}
