/** @jest-environment node */
import { readdirSync, readFileSync } from 'fs'
import { join } from 'path'

const root = join(__dirname, '..')

function files(folder: string): string[] {
  return readdirSync(join(root, folder), { withFileTypes: true }).flatMap((entry) => {
    const path = `${folder}/${entry.name}`
    return entry.isDirectory() ? files(path) : [path]
  })
}

const sources = [...files('app'), ...files('components')]
  .filter((path) => path.endsWith('.tsx') && !/\.(test|stories)\.tsx$/.test(path))
  .map((path) => ({ path, text: readFileSync(join(root, path), 'utf8') }))

const PALETTE =
  'black|gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose'

it.each([
  [
    'colours that are not in app/tokens.css',
    new RegExp(`\\b(?:bg|text|border|ring|outline|fill|stroke|divide|from|to|via)-(?:${PALETTE})\\b`),
  ],
  ['hand-made overlays: use components/Dialog, which works on phones and with keyboards', /\bfixed inset-0\b/],
  ['browser alerts: use Message or showToast', /(?<![\w.])(?:window\.)?alert\(/],
  ['text smaller than 12px, which is hard to read on a phone', /\btext-\[(?:[0-9]|1[01])(?:\.\d+)?px\]/],
])('no screen has %s', (_, pattern) => {
  expect(sources.filter(({ text }) => pattern.test(text)).map(({ path }) => path)).toEqual([])
})

it('only the words of Christ are red', () => {
  const users = sources.filter(({ text }) => /\b(?:text|bg|border)-christ\b/.test(text)).map(({ path }) => path)
  expect(users).toEqual(['components/Passage/Passage.tsx'])
})
