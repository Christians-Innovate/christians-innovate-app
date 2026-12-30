import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { JOHN_14 } from '@/stories/sample-data';
import Passage from './Passage';

const meta = {
  title: 'Components/Passage',
  component: Passage,
  args: { verses: JOHN_14 },
} satisfies Meta<typeof Passage>;
export default meta;

type Story = StoryObj<typeof meta>;

export const VerseByVerse: Story = {};
export const Paragraph: Story = { args: { layout: 'paragraph' } };
export const SeveralChapters: Story = {
  args: {
    verses: [
      ...JOHN_14.slice(0, 2),
      {
        bookName: 'Psalm',
        chapterNumber: 1,
        verseNumber: 1,
        text: 'Blessed is the man that walketh not in the counsel of the ungodly, nor standeth in the way of sinners, nor sitteth in the seat of the scornful.',
      },
    ],
  },
};
