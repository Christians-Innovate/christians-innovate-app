'use client'

import Link from 'next/link'
import Button, { buttonClasses } from '@/components/Button/Button'
import { deletePlan, setDefaultPlan } from './actions'
import { useState } from 'react'
import { Star } from 'lucide-react'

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
      alert('Error setting default plan: ' + result.error)
    }

    setUpdatingID(null)
  }

  async function handleDelete(planId: string, planTitle: string) {
    if (!confirm(`Are you sure you want to delete "${planTitle}"? This will also delete all associated daily readings.`)) {
      return
    }

    setDeletingId(planId)
    const result = await deletePlan(planId)

    if (result?.error) {
      alert('Error deleting plan: ' + result.error)
    }

    setDeletingId(null)
  }

  if (plans.length === 0) {
    return (
      <div className="bg-surface rounded-panel p-12 text-center">
        <h3 className="text-lg font-medium text-ink mb-2">No reading plans yet</h3>
        <p className="text-ink-muted">Create your first reading plan to get started.</p>
      </div>
    )
  }

  return (
    <div className="bg-surface rounded-panel overflow-hidden">
      <div className="px-4 pt-6 pb-3 sm:px-8">
        <h3 className="text-2xl font-bold tracking-tight">All Reading Plans</h3>
      </div>

      <div className="divide-y divide-rule">
        {plans.map((plan) => (
          <div key={plan.id} className="px-4 sm:px-8 py-4">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
              <div className="flex-1 min-w-0">
                <div className='flex items-center gap-2'>
                  <button
                    onClick={ () => handleSetDefault(plan.id)}
                    disabled={updatingID === plan.id}
                    className={`transition-colors p-1 rounded-full hover:bg-rule ${
                      plan.is_default ? 'text-accent' : 'text-rule-strong'
                    }`}
                    aria-label={plan.is_default ? "This is the default plan" : `Make ${plan.title} the default`}
                    title={plan.is_default ? "This is the default plan" : "Make default"}
                  >
                    <Star className={`h-5 w-5 ${plan.is_default ? 'fill-current' : ''}`} />
                  </button>
                <a
                  href={`/admin/plans/${plan.id}`}
                  className="block group"
                >
                  <h4 className="text-base sm:text-lg font-semibold text-ink group-hover:text-accent-hover transition">
                    {plan.title}
                  </h4>
                </a>  
                </div>

                  {plan.description && (
                    <p className="text-sm sm:text-base text-ink-muted mt-1">{plan.description}</p>
                  )}
                  <p className="text-xs sm:text-sm text-ink-muted mt-2">
                    {plan.is_default && 'Default plan. '}Created {new Date(plan.created_at).toLocaleDateString()}
                  </p>
                
              </div>

              <div className="flex items-center gap-2">
                <Link href={`/admin/plans/${plan.id}`} className={buttonClasses('secondary', 'sm')}>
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
