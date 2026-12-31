import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import ReadingRow from './ReadingRow';

const meta = {
  title: 'Components/ReadingRow',
  component: ReadingRow,
  args: { day: 266, reference: 'Ezekiel 13, John 14', href: '/dashboard/day/266', status: 'today' },
} satisfies Meta<typeof ReadingRow>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Today: Story = {};
export const Read: Story = { args: { status: 'read' } };
export const Missed: Story = { args: { status: 'missed' } };
export const Upcoming: Story = { args: { status: 'upcoming' } };
export const LongReference: Story = {
  args: { status: 'read', reference: 'Psalm 8, Proverbs 1, 2 John, 3 John and Revelation 1:1-20' },
};
