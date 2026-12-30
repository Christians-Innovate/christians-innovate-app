'use client'

import { useState } from 'react'
import { toggleProgress } from '../../actions'
import { Check } from 'lucide-react'
import Button from '@/components/Button/Button'
import { useRouter } from 'next/navigation'

interface MarkCompleteButtonProps {
  dayId: string
  isCompleted: boolean
}

export function MarkCompleteButton({ dayId, isCompleted }: MarkCompleteButtonProps) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    await toggleProgress(formData)

    setLoading(false)
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit}>
      <input type="hidden" name="day_id" value={dayId} />
      <input type="hidden" name="current_status" value={String(isCompleted)} />
      <Button
        type="submit"
        variant={isCompleted ? 'secondary' : 'primary'}
        pendingLabel={loading && 'Saving'}
        className="min-h-14 w-full text-lg sm:w-auto sm:px-8"
      >
        {isCompleted && <Check aria-hidden="true" className="h-5 w-5 text-success" />}
        {isCompleted ? 'Read. Undo?' : 'Mark as read'}
      </Button>
    </form>
  )
}
