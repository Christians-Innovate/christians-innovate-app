import type { ReactNode } from 'react'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { CalendarView } from '@/app/dashboard/calendar-view'
import { DayNavigation } from '@/app/dashboard/day/[dayId]/day-navigation'
import { CommentSection } from '@/app/dashboard/day/[dayId]/comment-section'
import { MarkCompleteButton } from '@/app/dashboard/day/[dayId]/mark-complete-button'
import { ReadingProgress } from '@/app/dashboard/reading-progress'
import { TodayHero } from '@/app/dashboard/today-hero'
import { VerseDisplay } from '@/app/dashboard/verse-display'
import { YearPanel } from '@/app/dashboard/year-panel'
import { DirectoryClient } from '@/app/directory/directory-client'
import { CreatePostForm } from '@/app/launch-prayer/create-post-form'
import { PostList } from '@/app/launch-prayer/post-list'
import { ResourceFilters } from '@/app/resources/resource-filters'
import { ResourceUploadForm } from '@/app/resources/resource-upload-form'
import AccountabilityHub from '@/components/accountability-hub'
import AppHeader from '@/components/AppHeader/AppHeader'
import { SignOutButton } from '@/components/auth/SignOutButton'
import CommunityPanel from '@/components/CommunityPanel/CommunityPanel'
import { UserProfileDropdown } from '@/app/user-profile-dropdown'
import { localToday, PLAN_DAYS } from '../sample-data'

const at = (pathname: string) => ({ parameters: { nextjs: { navigation: { pathname } } } })

const meta: Meta = {
  title: 'Screens/Member',
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <>
        <AppHeader account={<UserProfileDropdown fullName="Sample Member" avatarUrl={null} />} signOut={<SignOutButton />} unreadMessages={2} />
        <Story />
      </>
    ),
  ],
}
export default meta

const Page = ({ children }: { children: ReactNode }) => (
  <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-12">{children}</main>
)

const who = (full_name: string) => ({ full_name, avatar_url: null })
const now = new Date().toISOString()

export const Today: StoryObj = {
  ...at('/dashboard'),
  render: () => (
    <main className="mx-auto max-w-6xl space-y-2 px-2 pt-2 pb-20 sm:space-y-4 sm:px-8 sm:pt-6">
      <TodayHero days={PLAN_DAYS} serverToday={localToday} />
      <div className="grid gap-2 sm:gap-4 md:grid-cols-2">
        <CommunityPanel
          kind="prayer"
          post={{
            author: 'Sample Founder',
            avatarUrl: null,
            title: 'Wisdom about a co-founder',
            content: 'Please pray as I decide whether to take on a co-founder this month.',
          }}
        />
        <CommunityPanel
          kind="launch"
          post={{
            author: 'Sample Builder',
            avatarUrl: null,
            title: 'Volunteer scheduling is live',
            content: 'Looking for three churches to try it.',
          }}
        />
      </div>
      <YearPanel title="Bible in a Year" days={PLAN_DAYS} serverToday={localToday} />
      <section className="rounded-panel bg-surface p-4 sm:p-10">
        <h2 className="mb-6 text-3xl font-bold tracking-tight">All readings</h2>
        <CalendarView allDays={PLAN_DAYS} serverToday={localToday} />
      </section>
    </main>
  ),
}

export const TodayWithoutDates: StoryObj = {
  ...at('/dashboard'),
  render: () => (
    <main className="mx-auto max-w-6xl p-2 sm:p-8">
      <TodayHero
        days={[{ ...PLAN_DAYS[0], date_assigned: null, user_progress: [], scripture_reference: '1 Thessalonians 5:1-28' }]}
        serverToday={localToday}
      />
    </main>
  ),
}

export const ReadingList: StoryObj = {
  ...at('/dashboard'),
  render: () => (
    <Page>
      <section className="rounded-panel bg-surface p-4 sm:p-10">
        <ReadingProgress initialDays={PLAN_DAYS.slice(260, 272)} planId="1" hasMore={false} serverToday={localToday} />
      </section>
    </Page>
  ),
}

export const Reading: StoryObj = {
  ...at('/dashboard/day/1'),
  render: () => (
    <div className="min-h-screen bg-surface">
      <DayNavigation
        prevDay={{ id: '1', day_number: 1 }}
        nextDay={{ id: '3', day_number: 3 }}
        currentDayNumber={2}
      />
      <main className="mx-auto max-w-measure px-4 pt-6 pb-32 sm:px-0 sm:pt-10 xl:pb-20">
        <h1 className="mt-6 mb-8 font-title text-6xl font-extrabold tracking-tighter sm:text-8xl">John 14</h1>
        <VerseDisplay reference="John 14" showVersionSelector showViewModeToggle usePreferredTranslation />
        <div className="mt-12 mb-16">
          <MarkCompleteButton dayId="1" isCompleted={false} />
        </div>
        <CommentSection dayId="1" userId="1" />
      </main>
    </div>
  ),
}

export const LaunchAndPrayer: StoryObj = {
  ...at('/launch-prayer'),
  render: () => (
    <Page>
      <div className="mb-8">
        <CreatePostForm />
      </div>
      <PostList
        currentUserId="1"
        isAdmin
        posts={(['prayer', 'launch', 'win'] as const).map((type, index) => ({
          id: type,
          user_id: String(index + 1),
          type,
          title: ['Wisdom about a co-founder', 'Volunteer scheduling is live', 'First paying customer'][index],
          content: [
            'Please pray as I decide whether to take on a co-founder this month.',
            'Looking for three churches to try it.',
            'A small church in Ohio signed up on Friday. Thank you for praying.',
          ][index],
          is_active: index !== 2,
          is_hidden: false,
          created_at: now,
          user_profiles: who(['Sample Member', 'Sample Builder', 'Sample Founder'][index]),
        }))}
      />
    </Page>
  ),
}

export const Directory: StoryObj = {
  ...at('/directory'),
  render: () => (
    <DirectoryClient
      currentUserId="0"
      ownedGroups={[{ id: 'g', name: 'Tuesday Founders' }]}
      membershipByGroup={{}}
      pendingByGroup={{}}
      conversationByUserId={{
        '1': { id: 'a', status: 'accepted', requestedBy: '1' },
        '2': { id: 'b', status: 'pending', requestedBy: '2' },
        '3': { id: 'c', status: 'pending', requestedBy: '0' },
      }}
      profiles={['Sample Member', 'Sample Builder', 'Sample Founder', 'Sample Reader', 'Sample Maker'].map((full_name, index) => ({
        ...who(full_name),
        id: String(index),
        user_id: String(index),
        bio: index % 2 ? 'I build scheduling tools for churches and mentor first-time founders.' : null,
        skills: ['Design', 'Engineering', 'Marketing', 'Finance', 'Sales', 'Writing'].slice(0, 6 - index),
        interests: ['Education', 'Missions'].slice(0, 2 - (index % 2)),
        looking_for_business_partner: index === 1,
        looking_for_accountability_partner: index < 2,
        linkedin_url: 'https://example.com',
        facebook_url: null,
        twitter_url: null,
        website_url: index % 2 ? 'https://example.com' : null,
      }))}
    />
  ),
}

export const Resources: StoryObj = {
  ...at('/resources'),
  render: () => (
    <Page>
      <div className="mb-8">
        <ResourceUploadForm />
      </div>
      <ResourceFilters
        currentUserId="1"
        isAdmin
        resources={['Templates', 'Videos', 'Books', 'Tools'].map((category, index) => ({
          id: category,
          user_id: String(index + 1),
          title: ['One-page business plan', 'Pricing your first product', 'Every Good Endeavor', 'Budget sheet'][index],
          description: 'A short note about why this helped and who it is for.',
          file_url: index % 2 ? null : 'https://example.com/file.pdf',
          external_url: index % 2 ? 'https://example.com' : null,
          category,
          is_active: true,
          is_hidden: index === 3,
          created_at: now,
          user_profiles: who('Sample Member'),
        }))}
      />
    </Page>
  ),
}

export const Accountability: StoryObj = {
  ...at('/accountability'),
  render: () => (
    <AccountabilityHub
      currentUserId="1"
      group={{
        id: 'g',
        name: 'Tuesday Founders',
        target_objective: 'Ship one thing each month that serves our church',
        created_by: '1',
        rhythm_config: { frequency: 'weekly', day: 'Tuesday', time: '07:00' },
      }}
      members={[
        { user_id: '1', email: null, ...who('Sample Member') },
        { user_id: '2', email: null, ...who('Sample Builder') },
      ]}
      commitments={(['active', 'active', 'completed'] as const).map((status, index) => ({
        id: String(index),
        user_id: String((index % 2) + 1),
        commitment_text: ['Call three churches', 'Finish the pricing page', 'Read Proverbs 16'][index],
        status,
        due_date: localToday,
        completed_at: status === 'completed' ? now : null,
        created_at: now,
        user: who(index % 2 ? 'Sample Builder' : 'Sample Member'),
      }))}
      reflections={[
        {
          id: '1',
          facilitator_id: '2',
          reflection_notes: 'I kept avoiding the hard call. I made it on Thursday.',
          hard_question_response: 'What conversation are you avoiding?',
          session_date: localToday,
          created_at: now,
          user: who('Sample Builder'),
        },
      ]}
    />
  ),
}
