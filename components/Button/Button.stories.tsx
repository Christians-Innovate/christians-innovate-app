import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import Button from './Button';

const meta = {
  title: 'Components/Button',
  component: Button,
  args: { children: 'Mark as read' },
} satisfies Meta<typeof Button>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
export const Secondary: Story = { args: { variant: 'secondary' } };
export const Quiet: Story = { args: { variant: 'quiet' } };
export const Danger: Story = { args: { variant: 'danger', children: 'Delete post' } };
export const Small: Story = { args: { size: 'sm' } };
export const Pending: Story = { args: { pendingLabel: 'Saving...' } };
export const Disabled: Story = { args: { disabled: true } };
