'use client'

import Button from '@/components/Button/Button'
import Message from '@/components/Message/Message'
import { useSaveForm } from '../../use-save-form'
import { createDay } from './actions'
import { DayFields } from './day-fields'

export function CreateDayForm({ planId }: { planId: string }) {
  const { error, isSaving, handleSubmit } = useSaveForm(createDay, (form) => form.reset())

  return (
    <form onSubmit={handleSubmit} aria-labelledby="add-day" className="space-y-4 rounded-panel bg-surface p-5 sm:p-8">
      <h2 id="add-day" className="text-2xl font-bold tracking-tight">Add a day</h2>
      <input type="hidden" name="plan_id" value={planId} />
      <DayFields />
      {error && <Message>{error}</Message>}
      <Button type="submit" pendingLabel={isSaving && 'Adding…'} className="w-full sm:w-auto">
        Add day
      </Button>
    </form>
  )
}
