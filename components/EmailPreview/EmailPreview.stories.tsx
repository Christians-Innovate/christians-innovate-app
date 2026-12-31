import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { composeEmail } from '@/utils/email/compose';
import EmailPreview from './EmailPreview';

const meta = {
  title: 'Components/EmailPreview',
  component: EmailPreview,
  args: { html: '<p>Hello, how do I join an accountability group?</p>' },
} satisfies Meta<typeof EmailPreview>;
export default meta;

type Story = StoryObj<typeof meta>;

export const PlainMessage: Story = {};
export const MadeOfBlocks: Story = {
  args: {
    html: composeEmail([
      { type: 'badge', text: 'This week', color: 'blue' },
      { type: 'hero', heading: 'Weekly update', body: 'Here is what happened in the community this week.' },
      { type: 'primary-cta', label: 'Open the app', url: 'https://example.com' },
    ]),
  },
};
