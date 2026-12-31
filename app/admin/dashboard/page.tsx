import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { getPlanStatistics, getOverallStats } from './actions'
import { PlanStatsCard, OverallStatsCards } from './stats-cards'
import Link from 'next/link'
import { buttonClasses } from '@/components/Button/Button'
import Message from '@/components/Message/Message'
import { AdminHeader } from '../admin-header'

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  // Check if user is admin
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const { data: userRole } = await supabase
    .from('user_roles')
    .select('is_admin')
    .eq('user_id', user.id)
    .single()

  if (!userRole?.is_admin) {
    redirect('/dashboard')
  }

  // Fetch plan statistics
  const planStatsResult = await getPlanStatistics()
  const overallStats = await getOverallStats()

  if (planStatsResult.error) {
    return (
      <Message>We couldn&apos;t load the numbers. {planStatsResult.error}</Message>
    )
  }

  const planStats = planStatsResult.data || []

  return (
    <div className="space-y-6">
      <AdminHeader title="Overview" intro="How members are getting on with their reading plans." />

      {/* Overall Stats */}
      <OverallStatsCards
        totalUniqueSubscribers={overallStats.totalUniqueSubscribers ?? 0}
        totalPlans={overallStats.totalPlans ?? 0}
        recentCompletions={overallStats.recentCompletions ?? 0}
      />

      {/* Individual Plan Stats */}
      <div>
        <h2 className="mb-3 px-3 text-3xl font-bold tracking-tight sm:px-0">By plan</h2>

        {planStats.length === 0 ? (
          <div className="rounded-panel bg-surface p-5 sm:p-8">
            <h3 className="text-2xl font-bold tracking-tight">No reading plans yet</h3>
            <p className="mt-1 mb-5 text-ink-muted">Create one to see how members get on with it.</p>
            <Link href="/admin/plans" className={buttonClasses()}>
              Create a plan
            </Link>
          </div>
        ) : (
          <div className="space-y-2 sm:space-y-4">
            {planStats.map((stats) => (
              <PlanStatsCard key={stats.id} stats={stats} />
            ))}
          </div>
        )}
      </div>

      <p className="px-3 text-ink-muted sm:px-0">
        A reader is up to date when they have finished at least 80% of the days so far.
      </p>
    </div>
  )
}
