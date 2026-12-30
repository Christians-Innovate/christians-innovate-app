import path from 'node:path'
import type { StorybookConfig } from '@storybook/nextjs-vite'

/**
 * Screens call server actions, which can't run in Storybook. This swaps each action
 * for a harmless one, or for the version that preview.tsx puts in `storyActions`.
 */
const stubServerActions = {
  name: 'stub-server-actions',
  enforce: 'pre' as const,
  transform(code: string) {
    if (!/^\s*['"]use server['"]/.test(code)) return
    const names = Array.from(code.matchAll(/export async function (\w+)/g), ([, name]) => name)
    return {
      code: names
        .map((name) => `export const ${name} = async (...args) => globalThis.storyActions?.${name}?.(...args) ?? {}`)
        .join('\n'),
      map: null,
    }
  },
}

const config: StorybookConfig = {
  framework: '@storybook/nextjs-vite',
  stories: ['../stories/**/*.mdx', '../{stories,components}/**/*.stories.tsx'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  staticDirs: ['../public'],
  storySorts: [
    { method: 'alphabetical', order: ['Introduction', 'Map', 'Foundations', 'Screens', 'Components'] },
  ],
  core: { disableTelemetry: true },
  viteFinal: (viteConfig) => ({
    ...viteConfig,
    plugins: [stubServerActions, ...(viteConfig.plugins ?? [])],
    resolve: {
      ...viteConfig.resolve,
      alias: [
        // Never let a story reach the real database
        { find: '@/utils/supabase/client', replacement: path.resolve(process.cwd(), '.storybook/supabase-client.ts') },
        ...(Array.isArray(viteConfig.resolve?.alias)
          ? viteConfig.resolve.alias
          : Object.entries(viteConfig.resolve?.alias ?? {}).map(([find, replacement]) => ({ find, replacement }))),
      ],
    },
  }),
}

export default config
