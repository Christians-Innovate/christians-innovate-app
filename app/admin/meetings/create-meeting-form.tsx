'use client'

import { useState } from 'react'
import Button from '@/components/Button/Button'
import { MeetingDialog } from './meeting-dialog'

export function CreateMeetingForm() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Create a meeting</Button>
      {isOpen && <MeetingDialog onClose={() => setIsOpen(false)} />}
    </>
  )
}
