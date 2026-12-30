import { createClient } from '@/utils/supabase/server'
import { ensureDefaultPlanSubscription } from '@/lib/reading-plans'
import { redirect } from 'next/navigation'
import { unsubscribeFromPlan, getAllCalendarDays, getPlanDays } from './actions'
import { SubscribeButton } from './subscribe-button'
import { ReadingProgress } from './reading-progress'
import { CalendarView } from './calendar-view'
import { ViewToggle } from './view-toggle'
import { CommunityPanels } from './community-panels'
import { TodayHero } from './today-hero'
import { YearPanel } from './year-panel'
import { toDateKey } from './plan-dates'
import { buttonClasses } from '@/components/Button/Button'
import type { CalendarDay, PlanDay } from './types'
import Link from 'next/link'

export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>
}) {
  const supabase = await createClient()
  const resolvedParams = await searchParams
  const view = resolvedParams.view === 'list' ? 'list' : 'calendar'

  // 1. Check Auth
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return redirect('/login')
  }

  // 2. Get user's subscriptions
  const { data: subscriptions, error: subscriptionsError } = await supabase
    .from('plan_subscriptions')
    .select('plan_id')
    .eq('user_id', user.id)

  if (subscriptionsError) {
    console.error('Failed to fetch user subscriptions:', subscriptionsError)
  }

  const { data: userProfile, error: userProfileError } = await supabase
    .from('user_profiles')
    .select('bible_year')
    .eq('user_id', user.id)
    .single()
  if (userProfileError) {
    console.error('Failed to fetch userprofile', userProfileError)
  }

  const subscribedPlanIds: string[] = subscriptions?.map(s => s.plan_id) || []

  // Auto-enroll users who opted into the Bible reading plan but have no subscription yet
  if (!subscriptionsError && subscribedPlanIds.length === 0 && userProfile?.bible_year === true) {
    const autoSubscribedPlanId = await ensureDefaultPlanSubscription(supabase, user.id)
    if (autoSubscribedPlanId) {
      subscribedPlanIds.push(autoSubscribedPlanId)
    }
  }

  // Get user's accountability group status (use first group for the dashboard widget)
  let accountabilityStats = null
  const { data: firstMembership } = await supabase
    .from('user_group_memberships')
    .select('group_id')
    .eq('user_id', user.id)
    .limit(1)
    .single()

  if (firstMembership?.group_id) {
    const groupId = firstMembership.group_id

    const { data: group } = await supabase
      .from('accountability_groups')
      .select('name')
      .eq('id', groupId)
      .single()

    const { count: activeCommitments } = await supabase
      .from('group_commitments')
      .select('*', { count: 'exact', head: true })
      .eq('group_id', groupId)
      .eq('user_id', user.id)
      .eq('status', 'active')

    const { count: memberCount } = await supabase
      .from('user_group_memberships')
      .select('*', { count: 'exact', head: true })
      .eq('group_id', groupId)

    accountabilityStats = {
      groupName: group?.name,
      activeCommitments: activeCommitments || 0,
      memberCount: memberCount || 0,
    }
  }

  // 3. Fetch all reading plans (only when user has no active subscription)
  let availablePlans = null
  if (subscribedPlanIds.length === 0) {
    const { data } = await supabase
      .from('reading_plans')
      .select('*')
      .order('created_at', { ascending: false })
    availablePlans = data
  }

  // 4. If subscribed, fetch plan details + view-specific data
  let currentPlan = null
  let allDays: CalendarDay[] = []
  let listData: { days: PlanDay[]; hasMore: boolean } = { days: [], hasMore: false }

  if (subscribedPlanIds.length > 0) {
    const activePlanId = subscribedPlanIds[0]

    const { data: plan } = await supabase
      .from('reading_plans')
      .select('*')
      .eq('id', activePlanId)
      .single()

    currentPlan = plan

    // The hero and the windows need every day, whichever view is open below them
    const calendarResult = await getAllCalendarDays(activePlanId)
    if (calendarResult.error) {
      throw new Error(calendarResult.error)
    }
    allDays = calendarResult.days

    if (view === 'list') {
      const listResult = await getPlanDays(activePlanId, 0, 10)
      listData = { days: listResult.days, hasMore: listResult.hasMore }
    }
  }

  const serverToday = toDateKey(new Date())

  // Rendered in both subscribed and unsubscribed views
  const accountabilityPanel = (
    <section aria-labelledby="group-title" className="flex flex-wrap items-center justify-between gap-6 rounded-panel bg-surface p-6 sm:p-10">
      <div className="max-w-xl">
        <h2 id="group-title" className="text-3xl font-bold tracking-tight">
          {accountabilityStats ? accountabilityStats.groupName || 'Your group' : 'Find an accountability group'}
        </h2>
        <p className="mt-1 text-ink-muted">
          {accountabilityStats
            ? `${accountabilityStats.memberCount} ${accountabilityStats.memberCount === 1 ? 'member' : 'members'}. You have ${accountabilityStats.activeCommitments} active ${accountabilityStats.activeCommitments === 1 ? 'commitment' : 'commitments'}.`
            : 'Set goals with a few other believers who will pray for you and ask how it is going.'}
        </p>
      </div>
      <Link href="/accountability" className={buttonClasses('secondary')}>
        {accountabilityStats ? 'Open your group' : 'Browse groups'}
      </Link>
    </section>
  )

  return (
    <main className="mx-auto max-w-6xl space-y-2 px-2 pt-2 pb-20 sm:space-y-4 sm:px-8 sm:pt-6">
      {/* Show available plans if no default plan has been set yet */}
      {subscribedPlanIds.length === 0 && (
        <>
          <section aria-labelledby="plans-title" className="rounded-panel bg-accent p-6 text-white sm:p-10">
            <h1 id="plans-title" className="font-title text-5xl font-extrabold tracking-tighter sm:text-7xl">
              Choose a reading plan
            </h1>
            <p className="mt-4 text-lg sm:text-xl">
              {userProfile?.bible_year === true
                ? "We couldn't set up your Bible reading plan. Choose one here, or contact support if it happens again."
                : 'You will get a passage each day, with room to talk about it.'}
            </p>
            {availablePlans && availablePlans.length > 0 ? (
              <ul className="mt-8 space-y-2">
                {availablePlans.map((plan) => (
                  <li
                    key={plan.id}
                    className="flex flex-col gap-4 rounded-control bg-surface p-5 text-ink sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <h2 className="text-xl font-bold">{plan.title}</h2>
                      {plan.description && <p className="mt-1 text-ink-muted">{plan.description}</p>}
                    </div>
                    <SubscribeButton planId={plan.id} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-8 text-lg">There are no reading plans yet. Check back soon.</p>
            )}
          </section>
          <CommunityPanels userId={user.id} />
          {accountabilityPanel}
        </>
      )}

      {/* Show current plan if subscribed */}
      {subscribedPlanIds.length > 0 && currentPlan && (
        <>
          <TodayHero days={allDays} serverToday={serverToday} />
          <CommunityPanels userId={user.id} />
          <YearPanel
            title={currentPlan.title}
            description={currentPlan.description}
            days={allDays}
            serverToday={serverToday}
          >
            <form action={async () => {
              'use server'
              await unsubscribeFromPlan(currentPlan.id)
            }}>
              <button className="py-2 text-sm font-semibold text-ink-muted underline underline-offset-4 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent">
                Unsubscribe from this plan
              </button>
            </form>
          </YearPanel>
          <section aria-labelledby="readings-title" className="rounded-panel bg-surface p-4 sm:p-10">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 px-2 pt-2 sm:p-0">
              <h2 id="readings-title" className="text-3xl font-bold tracking-tight">All readings</h2>
              <ViewToggle currentView={view} />
            </div>
            {view === 'calendar' ? (
              <CalendarView allDays={allDays} serverToday={serverToday} />
            ) : (
              <ReadingProgress
                initialDays={listData.days}
                planId={currentPlan.id}
                hasMore={listData.hasMore}
                serverToday={serverToday}
              />
            )}
          </section>
          {accountabilityPanel}
        </>
      )}
    </main>
  )
}
