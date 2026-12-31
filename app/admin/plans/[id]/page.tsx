import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Message from '@/components/Message/Message'
import { AdminHeader } from '../../admin-header'
import { CreateDayForm } from './create-day-form'
import { DayList } from './day-list'

export default async function PlanDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  // Fetch the plan
  const { data: plan, error: planError } = await supabase
    .from('reading_plans')
    .select('*')
    .eq('id', id)
    .single()

  if (planError || !plan) {
    notFound()
  }

  // Fetch all days for this plan
  const { data: days, error: daysError } = await supabase
    .from('plan_days')
    .select('*')
    .eq('plan_id', id)
    .order('day_number', { ascending: true })

  if (daysError) {
    return (
      <Message>We couldn&apos;t load the days. {daysError.message}</Message>
    )
  }

  return (
    <div className="space-y-2 sm:space-y-4">
      <div className="pb-2">
        <AdminHeader
          back={{ href: '/admin/plans', label: 'Reading plans' }}
          title={plan.title}
          intro={
            <>
              {plan.description && <>{plan.description} </>}
              {days?.length || 0} {days?.length === 1 ? 'day' : 'days'} so far.
            </>
          }
        />
      </div>
      <CreateDayForm planId={id} />

      {/* Days List */}
      <DayList days={days || []} planId={id} />
    </div>
  )
}
