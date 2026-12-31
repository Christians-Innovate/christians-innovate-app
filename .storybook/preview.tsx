import type { Preview } from '@storybook/nextjs-vite'
import './node-globals'
// Next.js gives browser code a Buffer; the email editor relies on it
import { Buffer } from 'next/dist/compiled/buffer'
import { fontVariables } from '../app/fonts'
import { ToastContainer } from '../components/toast'
import { JOHN_14 } from '../stories/sample-data'
import '../app/globals.css'

Object.assign(globalThis, {
  Buffer,
  storyActions: {
    getUserPreferredTranslation: async () => 'KJV',
    getBibleVersesIndividually: async (reference: string) => ({
      reference,
      verses: JOHN_14.map((verse) => ({
        ...verse,
        text: typeof verse.text === 'string' ? verse.text : verse.text.map(({ text }) => text).join(''),
      })),
    }),
  },
})

const preview: Preview = {
  parameters: {
    layout: 'padded',
    nextjs: { appDirectory: true },
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        className={`${fontVariables} font-ui text-ink antialiased ${
          parameters.layout === 'fullscreen' ? 'min-h-screen bg-page' : ''
        }`}
      >
        <ToastContainer />
        <Story />
      </div>
    ),
  ],
}

export default preview
