'use client'

import Link from 'next/link'
import Button, { buttonClasses } from '@/components/Button/Button'
import { useState } from 'react'
import { PlanStats } from './actions'
import { SubscribersModal } from './subscribers-modal'

type StatsCardsProps = {
  stats: PlanStats
}

export function PlanStatsCard({ stats }: StatsCardsProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)

  const completionPercentage = stats.total_subscribers > 0
    ? Math.round((stats.up_to_date_count / stats.total_subscribers) * 100)
    : 0

  return (
    <>
      <div className="bg-surface rounded-panel overflow-hidden">
        <div className="px-5 pt-5 sm:px-8 sm:pt-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex-1">
              <h3 className="text-2xl font-bold tracking-tight">{stats.title}</h3>
              {stats.description && (
                <p className="mt-1 text-ink-muted">{stats.description}</p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={() => setIsModalOpen(true)}>
                See who is reading
              </Button>
              <Link href={`/admin/plans/${stats.id}`} className={buttonClasses('primary', 'sm')}>
                Manage
              </Link>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-8">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-3">
            {[
              ['Subscribers', stats.total_subscribers],
              ['Days in the plan', stats.total_days],
              ['Read in the last 7 days', stats.active_readers],
              ['Up to date', stats.up_to_date_count],
              ['Share up to date', `${completionPercentage}%`],
              ['Average progress', `${stats.average_completion_rate}%`],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-col-reverse justify-end">
                <dt className="text-ink-muted">{label}</dt>
                <dd className="text-4xl font-bold tracking-tight tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {isModalOpen && (
        <SubscribersModal planId={stats.id} planTitle={stats.title} onClose={() => setIsModalOpen(false)} />
      )}
    </>
  )
}

type OverallStatsProps = {
  totalUniqueSubscribers: number
  totalPlans: number
  recentCompletions: number
}

export function OverallStatsCards({ totalUniqueSubscribers, totalPlans, recentCompletions }: OverallStatsProps) {
  return (
    <dl className="grid gap-6 rounded-panel bg-accent p-5 text-white sm:grid-cols-3 sm:p-10">
      {[
        ['Members reading a plan', totalUniqueSubscribers],
        ['Reading plans', totalPlans],
        ['Readings in the last 7 days', recentCompletions],
      ].map(([label, value]) => (
        <div key={label} className="flex flex-col-reverse justify-end">
          <dt>{label}</dt>
          <dd className="text-6xl font-extrabold tracking-tighter tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
