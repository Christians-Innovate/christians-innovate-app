import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import CheckboxRow from './CheckboxRow';

const meta = {
  title: 'Components/CheckboxRow',
  component: CheckboxRow,
  args: { label: 'Daily reading reminder', defaultChecked: true },
} satisfies Meta<typeof CheckboxRow>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithDescription: Story = { args: { description: 'An email each morning with the reading for the day.' } };
export const Disabled: Story = { args: { disabled: true } };
