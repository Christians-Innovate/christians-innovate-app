import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { VerseDisplay } from '../../verse-display'
import ReactMarkdown from 'react-markdown'
import { ArrowLeft } from 'lucide-react'
import { CommentSection } from './comment-section'
import { MarkCompleteButton } from './mark-complete-button'
import { DayNavigation } from './day-navigation'
import Link from 'next/link'

export default async function DayViewPage({
  params,
}: {
  params: Promise<{ dayId: string }>
}) {
  const { dayId } = await params
  const supabase = await createClient()

  // Check auth
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return redirect('/login')
  }

  // Fetch the day details (no nested user_progress — see explicit query below)
  const { data: day, error: dayError } = await supabase
    .from('plan_days')
    .select(`*, reading_plans(id, title, description)`)
    .eq('id', dayId)
    .single()

  if (dayError || !day) {
    return redirect('/dashboard')
  }

  // Check if user is subscribed to this plan
  const { data: subscription } = await supabase
    .from('plan_subscriptions')
    .select('*')
    .eq('user_id', user.id)
    .eq('plan_id', day.reading_plans?.id)
    .single()

  if (!subscription) {
    return redirect('/dashboard')
  }

  // Fetch this user's progress explicitly — never use nested relationship syntax
  // because it relies on RLS alone and can expose another user's completed state.
  const { data: progressRow } = await supabase
    .from('user_progress')
    .select('is_completed')
    .eq('user_id', user.id)
    .eq('day_id', dayId)
    .maybeSingle()

  const isCompleted = progressRow?.is_completed || false

  // Fetch sibling days and total count for navigation
  const planId = day.reading_plans?.id
  const [prevResult, nextResult, countResult] = await Promise.all([
    supabase
      .from('plan_days')
      .select('id, day_number')
      .eq('plan_id', planId)
      .lt('day_number', day.day_number)
      .order('day_number', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('plan_days')
      .select('id, day_number')
      .eq('plan_id', planId)
      .gt('day_number', day.day_number)
      .order('day_number', { ascending: true })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('plan_days')
      .select('id', { count: 'exact', head: true })
      .eq('plan_id', planId),
  ])

  const prevDay = prevResult.data ?? null
  const nextDay = nextResult.data ?? null
  const totalDays = countResult.count ?? 0

  const [first, ...others] = (day.scripture_reference as string).split(',').map((part) => part.trim())
  const date = day.date_assigned
    ? new Date(`${day.date_assigned.slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
      })
    : `Day ${day.day_number}`

  return (
    <div className="min-h-screen bg-surface">
      <DayNavigation
        prevDay={prevDay}
        nextDay={nextDay}
        currentDayNumber={day.day_number}
      />
      <main className="mx-auto max-w-measure px-4 pt-6 pb-32 sm:px-0 sm:pt-10 xl:pb-20">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 py-2 font-semibold text-accent hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-accent"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Today
        </Link>

        <h1
          className={`mt-6 font-title font-extrabold tracking-tighter text-balance ${
            first.length > 14 ? 'text-5xl sm:text-6xl' : 'text-6xl sm:text-8xl'
          }`}
        >
          {first}
        </h1>
        {others.length > 0 && <p className="mt-3 text-xl">and {others.join(', ')}</p>}
        <p className="mt-3 mb-8 text-ink-muted">
          {date}, {day.reading_plans.title}
          {isCompleted ? '. You have read this.' : ''}
        </p>

        {day.content_markdown && (
          <section aria-labelledby="devotional-title" className="mb-10 rounded-panel bg-page p-6 sm:p-8">
            <h2 id="devotional-title" className="mb-3 text-2xl font-bold tracking-tight">Devotional</h2>
            <div className="rich-text">
              <ReactMarkdown>{day.content_markdown}</ReactMarkdown>
            </div>
          </section>
        )}

        <VerseDisplay
          reference={day.scripture_reference}
          translation="KJV"
          showVersionSelector={true}
          showViewModeToggle={true}
          defaultViewMode="verse-by-verse"
          usePreferredTranslation={true}
        />

        <div className="mt-12 mb-16">
          <MarkCompleteButton dayId={dayId} isCompleted={isCompleted} />
        </div>

        <CommentSection dayId={dayId} userId={user.id} />
      </main>
    </div>
  )
}
