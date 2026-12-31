import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import PasswordField from './PasswordField';

const meta = {
  title: 'Components/PasswordField',
  component: PasswordField,
  args: { label: 'Password', name: 'password', autoComplete: 'current-password' },
} satisfies Meta<typeof PasswordField>;
export default meta;

type Story = StoryObj<typeof meta>;

const NewPasswordDemo = () => {
  const [value, setValue] = useState('Psalm119');
  return (
    <PasswordField
      label="New password"
      autoComplete="new-password"
      showRules
      value={value}
      onChange={(e) => setValue(e.target.value)}
    />
  );
};

export const Default: Story = {};
export const NewPassword: Story = { render: () => <NewPasswordDemo /> };
export const WithError: Story = { args: { error: 'The passwords are not the same.' } };
