import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import Avatar from './Avatar';

const meta = {
  title: 'Components/Avatar',
  component: Avatar,
  args: { name: 'Sample Member' },
} satisfies Meta<typeof Avatar>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Initials: Story = {};
export const Photo: Story = { args: { src: '/android-chrome-192x192.png' } };
export const Large: Story = { args: { size: 72 } };
