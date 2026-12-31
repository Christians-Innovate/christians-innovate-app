import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import LocalTime from './LocalTime';

const meta = {
  title: 'Components/LocalTime',
  component: LocalTime,
  args: {
    date: '2026-01-15T17:00:00Z',
    format: (date: string) => new Date(date).toLocaleString([], { dateStyle: 'long', timeStyle: 'short' }),
  },
} satisfies Meta<typeof LocalTime>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
