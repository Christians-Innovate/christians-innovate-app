import { createClient } from '@/utils/supabase/server'
import Message from '@/components/Message/Message'
import { AdminHeader } from '../admin-header'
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
      <Message>We couldn&apos;t load the plans. {error.message}</Message>
    )
  }

  return (
    <div className="space-y-2 sm:space-y-4">
      <div className="pb-2">
        <AdminHeader title="Reading plans" intro="Create a plan, then add what to read each day." />
      </div>

      <CreatePlanForm />

      <PlanList plans={plans || []} />
    </div>
  )
}
