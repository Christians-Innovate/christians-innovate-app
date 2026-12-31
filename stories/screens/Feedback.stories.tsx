import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { FeedbackButton } from '@/components/feedback-button'

const meta: Meta = { title: 'Screens/Feedback', parameters: { layout: 'fullscreen' } }
export default meta

/** Sits in the corner of every page, apart from an open conversation. */
export const Launcher: StoryObj = { render: () => <FeedbackButton userId="1" /> }
export const Form: StoryObj = {
  render: () => <FeedbackButton userId="1" />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Send feedback' }))
  },
}
