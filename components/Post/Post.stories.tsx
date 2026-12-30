import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import Button from '../Button/Button';
import Post from './Post';

const meta = {
  title: 'Components/Post',
  component: Post,
  args: {
    author: 'Sample Builder',
    when: '2 hours ago',
    children: 'Our scheduling tool for church volunteers went live this morning.',
  },
} satisfies Meta<typeof Post>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Comment: Story = {};
export const Launch: Story = { args: { kind: 'Launch' } };
export const PrayerWithAction: Story = {
  args: {
    kind: 'Prayer',
    children: 'Please pray for wisdom as I decide whether to take on a co-founder.',
    actions: (
      <Button variant="quiet" size="sm">
        I prayed for this
      </Button>
    ),
  },
};
/** A long post beside a real photo: the photo must stay a circle, not stretch to the post's height. */
export const LongPostWithPhoto: Story = {
  args: {
    kind: 'Launch',
    avatarUrl: '/logo.png',
    children: Array.from({ length: 6 }, (_, index) => (
      <p key={index} className="mb-3">
        We started with three churches in one town and a shared spreadsheet. Every week somebody told us what still hurt,
        and every week we fixed one thing.
      </p>
    )),
  },
};
