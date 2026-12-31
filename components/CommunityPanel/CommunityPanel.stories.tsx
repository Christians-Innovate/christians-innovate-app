import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import CommunityPanel from './CommunityPanel';

const meta = {
  title: 'Components/CommunityPanel',
  component: CommunityPanel,
  args: {
    kind: 'prayer',
    post: {
      author: 'Sample Founder',
      avatarUrl: null,
      title: 'Wisdom about a co-founder',
      content: 'Please pray as I decide whether to take on a co-founder this month.',
    },
  },
} satisfies Meta<typeof CommunityPanel>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Prayer: Story = {};
export const Launch: Story = {
  args: {
    kind: 'launch',
    post: {
      author: 'Sample Builder',
      avatarUrl: null,
      title: 'Volunteer scheduling is live',
      content: 'Looking for three churches to try it.',
    },
  },
};
export const Empty: Story = { args: { post: null } };
