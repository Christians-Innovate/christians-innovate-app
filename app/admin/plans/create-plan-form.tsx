'use client'

import Button from '@/components/Button/Button'
import Message from '@/components/Message/Message'
import TextField from '@/components/TextField/TextField'
import { useSaveForm } from '../use-save-form'
import { createPlan } from './actions'

export function CreatePlanForm() {
  const { error, isSaving, handleSubmit } = useSaveForm(createPlan, (form) => form.reset())

  return (
    <form onSubmit={handleSubmit} aria-labelledby="create-plan" className="space-y-4 rounded-panel bg-surface p-5 sm:p-8">
      <h2 id="create-plan" className="text-2xl font-bold tracking-tight">Create a plan</h2>
      <TextField label="Title" name="title" required placeholder="Bible in a Year 2027" />
      <TextField label="Description (optional)" name="description" multiline />
      {error && <Message>{error}</Message>}
      <Button type="submit" pendingLabel={isSaving && 'Creating…'} className="w-full sm:w-auto">
        Create plan
      </Button>
    </form>
  )
}
