import type { Meta, StoryObj } from '@storybook/nextjs-vite'

const meta: Meta = { title: 'Foundations/Tokens' }
export default meta

const COLORS = [
  ['ink', 'bg-ink', 'Text and headings'],
  ['ink-muted', 'bg-ink-muted', 'Dates, hints and secondary text'],
  ['page', 'bg-page', 'Page background'],
  ['surface', 'bg-surface', 'Header, inputs and the reading page'],
  ['rule', 'bg-rule', 'Lines between items'],
  ['rule-strong', 'bg-rule-strong', 'Input borders and section breaks'],
  ['accent', 'bg-accent', 'Buttons, links and focus'],
  ['accent-hover', 'bg-accent-hover', 'Hovered buttons and links'],
  ['accent-wash', 'bg-accent-wash', 'Hovered rows and avatars'],
  ['pray', 'bg-pray', 'Prayer'],
  ['build', 'bg-build', 'Work and launches'],
  ['christ', 'bg-christ', 'The words of Christ. Nothing else'],
  ['success', 'bg-success', 'Completed, always with a word'],
  ['success-wash', 'bg-success-wash', 'Behind a success message'],
  ['caution-wash', 'bg-caution-wash', 'Behind a notice'],
  ['danger-wash', 'bg-danger-wash', 'Behind an error message'],
  ['danger', 'bg-danger', 'Errors and destructive buttons, always with a word'],
]

export const Colors: StoryObj = {
  render: () => (
    <ul className="max-w-2xl divide-y divide-rule border-y border-rule">
      {COLORS.map(([name, swatch, use]) => (
        <li key={name} className="grid grid-cols-[3rem_6.5rem_1fr] items-center gap-3 sm:grid-cols-[4rem_8rem_1fr] sm:gap-4 py-2">
          <span className={`h-12 rounded-control border border-rule ${swatch}`} />
          <span className="font-semibold">{name}</span>
          <span className="text-ink-muted">{use}</span>
        </li>
      ))}
    </ul>
  ),
}

export const Typography: StoryObj = {
  render: () => (
    <dl className="max-w-measure space-y-8 [&_dt]:mb-1 [&_dt]:text-sm [&_dt]:text-ink-muted">
      <div>
        <dt>Passage title, text-5xl to text-7xl, font-title</dt>
        <dd className="font-title text-7xl leading-none font-extrabold tracking-tighter">John 14</dd>
      </div>
      <div>
        <dt>Scripture, text-scripture</dt>
        <dd className="font-scripture text-scripture">
          Abide in me, and I in you. As the branch cannot bear fruit of itself, except it abide in
          the vine; no more can ye, except ye abide in me.
        </dd>
      </div>
      <div>
        <dt>Section title, text-3xl</dt>
        <dd className="text-3xl font-bold tracking-tight">Launch &amp; Prayer</dd>
      </div>
      <div>
        <dt>Body, text-base</dt>
        <dd>Please pray for wisdom as I decide whether to take on a co-founder.</dd>
      </div>
      <div>
        <dt>Secondary, text-sm</dt>
        <dd className="text-sm text-ink-muted">September: 20 days read</dd>
      </div>
    </dl>
  ),
}
