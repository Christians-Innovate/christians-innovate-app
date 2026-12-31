'use client'

import { useState } from 'react'
import Button from '@/components/Button/Button'
import Dialog from '@/components/Dialog/Dialog'
import { showToast } from '@/components/toast'

const AVAILABLE_VARIABLES = [
  {
    category: 'Member',
    variables: [
      { key: '{{user.name}}', description: 'Full name' },
      { key: '{{user.email}}', description: 'Email address' },
      { key: '{{user.id}}', description: 'Member ID' },
    ],
  },
  {
    category: 'Reading day',
    variables: [
      { key: '{{day.number}}', description: 'Day number in the plan' },
      { key: '{{day.scripture}}', description: 'Scripture reference' },
      { key: '{{day.title}}', description: 'Reading plan title' },
      { key: '{{day.link}}', description: 'Link to the day' },
    ],
  },
  {
    category: 'Meeting',
    variables: [
      { key: '{{meeting.title}}', description: 'Meeting title' },
      { key: '{{meeting.description}}', description: 'Meeting description' },
      { key: '{{meeting.date}}', description: 'Meeting date' },
      { key: '{{meeting.time}}', description: 'Meeting time' },
      { key: '{{meeting.zoom_link}}', description: 'Zoom link' },
    ],
  },
  {
    category: 'Weekly digest',
    variables: [
      { key: '{{digest.launches}}', description: 'Number of launches' },
      { key: '{{digest.prayers}}', description: 'Number of prayer requests' },
      { key: '{{digest.wins}}', description: 'Number of wins' },
    ],
  },
  {
    category: 'Links',
    variables: [
      { key: '{{unsubscribe_link}}', description: 'Unsubscribe link' },
      { key: '{{site_url}}', description: 'Address of the app' },
    ],
  },
]

interface VariablePickerProps {
  /** Puts the detail into a field. Without it, the detail is copied to paste anywhere. */
  onInsert?: (variable: string) => void
  label?: string
}

/** Details that are filled in for each person when the email is sent, such as their name. */
export function VariablePicker({ onInsert, label = 'Insert a detail' }: VariablePickerProps) {
  const [isOpen, setIsOpen] = useState(false)

  const choose = async (variable: string) => {
    setIsOpen(false)
    if (onInsert) {
      onInsert(variable)
      return
    }
    try {
      await navigator.clipboard.writeText(variable)
      showToast(`Copied ${variable}. Paste it where you want it.`)
    } catch {
      showToast(`We couldn't copy it. Type ${variable} where you want it.`, 'error')
    }
  }

  return (
    <>
      <Button variant="secondary" size="sm" onClick={() => setIsOpen(true)}>
        {label}
      </Button>
      {isOpen && (
        <Dialog
          title={label}
          description="It is filled in for each person when the email is sent."
          onClose={() => setIsOpen(false)}
        >
          <div className="space-y-5">
            {AVAILABLE_VARIABLES.map(({ category, variables }) => (
              <section key={category}>
                <h3 className="font-bold">{category}</h3>
                <ul className="-mx-2">
                  {variables.map(({ key, description }) => (
                    <li key={key}>
                      <button
                        type="button"
                        onClick={() => choose(key)}
                        className="w-full rounded-control px-2 py-2.5 text-left hover:bg-accent-wash focus-visible:outline-2 focus-visible:outline-accent"
                      >
                        <span className="block">{description}</span>
                        <span className="block text-sm break-all text-ink-muted">{key}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </Dialog>
      )}
    </>
  )
}
