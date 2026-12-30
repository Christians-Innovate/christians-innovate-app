import { createClient } from '@/utils/supabase/server'
import { CreatePlanForm } from './create-plan-form'
import { PlanList } from './plan-list'

export default async function PlansPage() {
  const supabase = await createClient()

  const { data: plans, error } = await supabase
    .from('reading_plans')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    return (
      <div className="bg-danger-wash border border-danger/40 text-danger px-4 py-3 rounded">
        Error loading plans: {error.message}
      </div>
    )
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <h2 className="text-2xl sm:text-3xl tracking-tight font-bold text-ink mb-2">Reading Plans</h2>
        <p className="text-sm sm:text-base text-ink-muted">Manage your reading plans and daily content</p>
      </div>

      <CreatePlanForm />

      <PlanList plans={plans || []} />
    </div>
  )
}
