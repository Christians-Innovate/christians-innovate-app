import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import Button from '../Button/Button';
import AuthScreen from './AuthScreen';

const meta = {
  title: 'Components/AuthScreen',
  component: AuthScreen,
  parameters: { layout: 'fullscreen' },
  args: {
    title: 'Check your email',
    intro: 'We sent a link to name@example.com. It works for one hour.',
    children: <Button className="w-full">Back to log in</Button>,
    footer: "Can't find it? Look in your spam folder.",
  },
} satisfies Meta<typeof AuthScreen>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
