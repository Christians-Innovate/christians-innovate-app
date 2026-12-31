import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import SubmitButton from './SubmitButton';

const meta = {
  title: 'Components/SubmitButton',
  component: SubmitButton,
  args: { children: 'Log in', pendingLabel: 'Logging in' },
  decorators: [
    (Story) => (
      <form action={() => new Promise<void>((resolve) => setTimeout(resolve, 1500))}>
        <Story />
      </form>
    ),
  ],
} satisfies Meta<typeof SubmitButton>;
export default meta;

/** Press it to see the working state. */
export const Default: StoryObj<typeof meta> = {};
