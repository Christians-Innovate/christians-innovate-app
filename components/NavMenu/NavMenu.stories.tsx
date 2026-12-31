import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import NavMenu from './NavMenu';

const meta = {
  title: 'Components/NavMenu',
  component: NavMenu,
  args: {
    label: 'Community',
    links: [
      { href: '/launch-prayer', label: 'Launch & Prayer' },
      { href: '/directory', label: 'Directory' },
      { href: '/accountability', label: 'Accountability' },
    ],
  },
  decorators: [
    (Story) => (
      <div className="flex h-56 items-start">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof NavMenu>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Closed: Story = {};
export const Open: Story = {
  parameters: { nextjs: { navigation: { pathname: '/directory' } } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Community' }));
  },
};
