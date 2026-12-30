import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { getPlanStatistics, getOverallStats } from './actions'
import { PlanStatsCard, OverallStatsCards } from './stats-cards'
import { RefreshCw } from 'lucide-react'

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
      <div className="bg-danger-wash border border-danger/40 text-danger px-4 py-3 rounded">
        Error loading statistics: {planStatsResult.error}
      </div>
    )
  }

  const planStats = planStatsResult.data || []

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-title text-4xl tracking-tighter font-extrabold text-ink mb-2">
            Overview
          </h1>
          <p className="text-sm sm:text-base text-ink-muted">
            How members are getting on with their reading plans.
          </p>
        </div>
        <form>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-control hover:bg-accent-hover transition font-semibold"
          >
            <RefreshCw className="h-4 w-4" />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </form>
      </div>

      {/* Overall Stats */}
      <OverallStatsCards
        totalUniqueSubscribers={overallStats.totalUniqueSubscribers ?? 0}
        totalPlans={overallStats.totalPlans ?? 0}
        recentCompletions={overallStats.recentCompletions ?? 0}
      />

      {/* Individual Plan Stats */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-2xl sm:text-3xl tracking-tight font-bold text-ink">By plan</h2>
        </div>

        {planStats.length === 0 ? (
          <div className="bg-surface rounded-panel p-12 text-center">
            <h3 className="text-lg font-medium text-ink mb-2">No reading plans yet</h3>
            <p className="text-ink-muted mb-4">Create your first reading plan to start tracking engagement.</p>
            <a
              href="/admin/plans"
              className="inline-flex items-center px-4 py-2 bg-accent text-white rounded-control hover:bg-accent-hover transition font-semibold"
            >
              Create Reading Plan
            </a>
          </div>
        ) : (
          <div className="space-y-6">
            {planStats.map((stats) => (
              <PlanStatsCard key={stats.id} stats={stats} />
            ))}
          </div>
        )}
      </div>

      <p className="text-ink-muted">
        A reader is up to date when they have finished at least 80% of the days so far.
      </p>
    </div>
  )
}
