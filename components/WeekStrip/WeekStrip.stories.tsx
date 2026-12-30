import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { weekAround } from '@/app/dashboard/plan-dates';
import { localToday, PLAN_DAYS } from '@/stories/sample-data';
import WeekStrip from './WeekStrip';

const meta = {
  title: 'Components/WeekStrip',
  component: WeekStrip,
  args: { days: weekAround(PLAN_DAYS, localToday), today: localToday },
  decorators: [
    (Story) => (
      <div className="rounded-panel bg-accent p-4 sm:p-10">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof WeekStrip>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
