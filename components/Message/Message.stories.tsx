import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import Message from './Message';

const meta = {
  title: 'Components/Message',
  component: Message,
  args: { children: 'Your changes are saved.' },
} satisfies Meta<typeof Message>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Success: Story = { args: { tone: 'success' } };
/** Brown, not red: red is only for the words of Christ. */
export const Error: Story = { args: { tone: 'error', children: "We couldn't save that. Please try again." } };
export const Info: Story = { args: { tone: 'info', children: 'Check your email to confirm your account.' } };
