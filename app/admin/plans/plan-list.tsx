'use client'

import Link from 'next/link'
import Button, { buttonClasses } from '@/components/Button/Button'
import { deletePlan, setDefaultPlan } from './actions'
import { useState } from 'react'
import LocalTime from '@/components/LocalTime/LocalTime'
import { showToast } from '@/components/toast'

type Plan = {
  id: string
  title: string
  description: string | null
  created_at: string
  is_default: boolean
}

export function PlanList({ plans }: { plans: Plan[] }) {
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [updatingID, setUpdatingID] = useState<string | null>(null)

  async function handleSetDefault(planId: string) {
    setUpdatingID(planId)
    const result = await setDefaultPlan(planId)

    if (result?.error) {
      showToast(`The default plan wasn't changed. ${result.error}`, 'error')
    }

    setUpdatingID(null)
  }

  async function handleDelete(planId: string, planTitle: string) {
    if (!confirm(`Delete "${planTitle}" and all of its readings? This cannot be undone.`)) {
      return
    }

    setDeletingId(planId)
    const result = await deletePlan(planId)

    if (result?.error) {
      showToast(`The plan wasn't deleted. ${result.error}`, 'error')
    }

    setDeletingId(null)
  }

  if (plans.length === 0) {
    return (
      <p className="rounded-panel bg-surface p-5 text-ink-muted sm:p-8">No plans yet. Create the first one above.</p>
    )
  }

  return (
    <div className="bg-surface rounded-panel overflow-hidden">
      <div className="px-5 pt-5 pb-3 sm:px-8 sm:pt-8">
        <h2 className="text-2xl font-bold tracking-tight">All plans</h2>
      </div>

      <div className="divide-y divide-rule">
        {plans.map((plan) => (
          <div key={plan.id} className="px-5 sm:px-8 py-4">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold break-words">{plan.title}</h3>

                  {plan.description && (
                    <p className="mt-1 text-ink-muted">{plan.description}</p>
                  )}
                  <p className="mt-1 text-ink-muted">
                    {plan.is_default && <span className="font-semibold text-accent">New members start with this plan. </span>}Created <LocalTime date={plan.created_at} format={(date) => new Date(date).toLocaleDateString('en-US', { dateStyle: 'medium' })} />
                  </p>
                
              </div>

              <div className="-ml-3 flex flex-wrap items-center gap-1 sm:ml-0">
                {!plan.is_default && (
                  <Button
                    variant="quiet"
                    size="sm"
                    pendingLabel={updatingID === plan.id && 'Saving'}
                    onClick={() => handleSetDefault(plan.id)}
                    aria-label={`Make ${plan.title} the default`}
                  >
                    Make default
                  </Button>
                )}
                <Link href={`/admin/plans/${plan.id}`} className={`${buttonClasses('secondary', 'sm')} ml-3 sm:ml-0`}>
                  Manage days
                </Link>
                <Button
                  variant="quiet"
                  size="sm"
                  pendingLabel={deletingId === plan.id && 'Deleting'}
                  onClick={() => handleDelete(plan.id, plan.title)}
                >
                  Delete
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
