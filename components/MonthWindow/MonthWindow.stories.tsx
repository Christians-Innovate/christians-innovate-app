import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { TODAY, YEAR } from '@/stories/sample-data';
import { groupByMonth } from './months';
import MonthWindow from './MonthWindow';

const months = groupByMonth(YEAR, TODAY);

const meta = {
  title: 'Components/MonthWindow',
  component: MonthWindow,
  args: { month: months[8], today: TODAY, className: 'w-72' },
} satisfies Meta<typeof MonthWindow>;
export default meta;

type Story = StoryObj<typeof meta>;

export const PartWay: Story = {};
export const Finished: Story = { args: { month: months[2] } };
export const NotStarted: Story = { args: { month: months[10] } };
