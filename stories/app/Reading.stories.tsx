import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { CalendarView } from '@/app/dashboard/calendar-view'
import { DayNavigation } from '@/app/dashboard/day/[dayId]/day-navigation'
import { SortControls } from '@/app/dashboard/sort-controls'
import { ViewToggle } from '@/app/dashboard/view-toggle'
import { localToday, PLAN_DAYS } from '../sample-data'
import Button from '@/components/Button/Button'
import { showToast, ToastContainer } from '@/components/toast'

const meta: Meta = { title: 'Components/Reading plan' }
export default meta

function SortControlsDemo() {
  const [sort, setSort] = useState<React.ComponentProps<typeof SortControls>['currentSort']>('day-asc')
  return <SortControls currentSort={sort} onSortChange={setSort} />
}

export const Calendar: StoryObj = {
  render: () => (
    <CalendarView
      serverToday={localToday}
      allDays={PLAN_DAYS}
    />
  ),
}
export const ViewSwitcher: StoryObj = { render: () => <ViewToggle currentView="calendar" /> }
export const Sort: StoryObj = { render: () => <SortControlsDemo /> }
export const DayArrows: StoryObj = {
  render: () => (
    <DayNavigation
      prevDay={{ id: '41', day_number: 41 }}
      nextDay={{ id: '43', day_number: 43 }}
      currentDayNumber={42}
    />
  ),
}
export const Toasts: StoryObj = {
  render: () => (
    <>
      <ToastContainer />
      <div className="flex gap-3">
        <Button variant="secondary" onClick={() => showToast('Saved')}>Show success</Button>
        <Button variant="secondary" onClick={() => showToast('Something went wrong', 'error')}>Show error</Button>
        <Button variant="secondary" onClick={() => showToast('New reading available', 'info')}>Show info</Button>
      </div>
    </>
  ),
}
