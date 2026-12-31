import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { groupByMonth } from '@/components/MonthWindow/months';
import { TODAY, YEAR } from '@/stories/sample-data';
import WindowArcade from './WindowArcade';

const meta = {
  title: 'Components/WindowArcade',
  component: WindowArcade,
  args: { months: groupByMonth(YEAR, TODAY), today: TODAY },
} satisfies Meta<typeof WindowArcade>;
export default meta;

export const Year: StoryObj<typeof meta> = {};
