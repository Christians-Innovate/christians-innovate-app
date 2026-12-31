'use client'

import { useRouter, usePathname } from 'next/navigation'
import SegmentedControl from '@/components/SegmentedControl/SegmentedControl'

interface ViewToggleProps {
  currentView: 'calendar' | 'list'
}

export function ViewToggle({ currentView }: ViewToggleProps) {
  const router = useRouter()
  const pathname = usePathname()

  return (
    <SegmentedControl
      label="View"
      value={currentView}
      onChange={(view) => router.push(view === 'calendar' ? pathname : `${pathname}?view=list`, { scroll: false })}
      options={[
        { value: 'calendar', label: 'Calendar' },
        { value: 'list', label: 'List' },
      ]}
    />
  )
}
