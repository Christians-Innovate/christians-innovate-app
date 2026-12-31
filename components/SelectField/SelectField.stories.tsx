import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import SelectField from './SelectField';

const meta = {
  title: 'Components/SelectField',
  component: SelectField,
  args: {
    label: 'How often do you meet?',
    children: (
      <>
        <option>Every week</option>
        <option>Every two weeks</option>
        <option>Every month</option>
      </>
    ),
  },
} satisfies Meta<typeof SelectField>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithHint: Story = { args: { hint: 'You can change this later.' } };
export const WithError: Story = { args: { error: 'Choose how often you meet.' } };
