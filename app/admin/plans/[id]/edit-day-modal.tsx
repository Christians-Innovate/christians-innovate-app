'use client'

import Button from '@/components/Button/Button'
import Dialog from '@/components/Dialog/Dialog'
import Message from '@/components/Message/Message'
import { useSaveForm } from '../../use-save-form'
import { updateDay } from './actions'
import { DayFields, type Day } from './day-fields'

export function EditDayModal({ day, onClose }: { day: Day; onClose: () => void }) {
  const { error, isSaving, handleSubmit } = useSaveForm(updateDay, onClose)

  return (
    <Dialog
      title={`Edit day ${day.day_number}`}
      onClose={onClose}
      footer={
        <Button type="submit" form="edit-day" pendingLabel={isSaving && 'Saving…'}>
          Save changes
        </Button>
      }
    >
      <form id="edit-day" onSubmit={handleSubmit} className="space-y-4">
        <input type="hidden" name="day_id" value={day.id} />
        <input type="hidden" name="plan_id" value={day.plan_id} />
        <DayFields day={day} />
        {error && <Message>{error}</Message>}
      </form>
    </Dialog>
  )
}
