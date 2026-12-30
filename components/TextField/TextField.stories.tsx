import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import TextField from './TextField';

const meta = {
  title: 'Components/TextField',
  component: TextField,
  args: { label: 'Email', name: 'email', type: 'email' },
} satisfies Meta<typeof TextField>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithHint: Story = { args: { hint: 'We only use this to sign you in.' } };
export const WithError: Story = {
  args: { defaultValue: 'name@', error: 'Enter a full email address, like name@example.com.' },
};
export const Multiline: Story = { args: { label: 'Add a comment', name: 'comment', multiline: true } };
export const Disabled: Story = { args: { disabled: true, defaultValue: 'name@example.com' } };
