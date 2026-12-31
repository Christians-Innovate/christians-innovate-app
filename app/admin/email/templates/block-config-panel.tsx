'use client'

import type { ReactNode } from 'react'
import { Plus } from 'lucide-react'
import Button from '@/components/Button/Button'
import SelectField from '@/components/SelectField/SelectField'
import TextField from '@/components/TextField/TextField'
import type { BadgeColor, EmailBlock, StatsRowBlock, TwoColumnBlock } from '@/utils/email/blocks'

interface FieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  hint?: string
}

const Field = ({ onChange, ...props }: FieldProps) => (
  <TextField {...props} onChange={(e) => onChange(e.target.value)} />
)

const LongField = ({ onChange, ...props }: FieldProps) => (
  <TextField {...props} multiline rows={3} onChange={(e) => onChange(e.target.value)} />
)

const ColorField = ({ value, onChange }: { value: BadgeColor; onChange: (value: BadgeColor) => void }) => (
  <SelectField label="Color" value={value} onChange={(e) => onChange(e.target.value as BadgeColor)}>
    <option value="blue">Blue</option>
    <option value="green">Green</option>
    <option value="purple">Purple</option>
    <option value="orange">Orange</option>
  </SelectField>
)

function Item({ title, onRemove, children }: { title: string; onRemove?: () => void; children: ReactNode }) {
  return (
    <div role="group" aria-label={title} className="min-w-0 space-y-3 rounded-control bg-page p-3">
      <div className="flex min-h-11 items-center justify-between gap-2">
        <p className="font-semibold">{title}</p>
        {onRemove && (
          <Button variant="quiet" size="sm" onClick={onRemove} aria-label={`Remove ${title.toLowerCase()}`}>
            Remove
          </Button>
        )}
      </div>
      {children}
    </div>
  )
}

const AddButton = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
  <Button variant="secondary" onClick={onClick}>
    <Plus aria-hidden="true" className="h-5 w-5" />
    {children}
  </Button>
)

const replaceAt = <T,>(list: readonly T[], index: number, changes: Partial<T>): T[] =>
  list.map((item, i) => (i === index ? { ...item, ...changes } : item))

interface BlockConfigPanelProps {
  block: EmailBlock
  onChange: (updated: EmailBlock) => void
}

/** The settings of one block of an email. */
export function BlockConfigPanel({ block, onChange }: BlockConfigPanelProps) {
  return <div className="space-y-4">{renderFields(block, onChange)}</div>
}

function renderFields(block: EmailBlock, onChange: BlockConfigPanelProps['onChange']): ReactNode {
  switch (block.type) {
    case 'badge':
      return (
        <>
          <Field
            label="Text"
            value={block.text}
            onChange={(text) => onChange({ ...block, text })}
            placeholder="This week"
          />
          <ColorField value={block.color} onChange={(color) => onChange({ ...block, color })} />
        </>
      )
    case 'hero':
      return (
        <>
          <Field label="Heading" value={block.heading} onChange={(heading) => onChange({ ...block, heading })} />
          <LongField
            label="Text"
            value={block.body}
            onChange={(body) => onChange({ ...block, body })}
            hint="You can use <strong>, <em> and <a href>."
          />
        </>
      )
    case 'primary-cta':
      return (
        <>
          <Field label="Button" value={block.label} onChange={(label) => onChange({ ...block, label })} />
          <Field
            label="Opens"
            value={block.url}
            onChange={(url) => onChange({ ...block, url })}
            placeholder="{{site_url}}/dashboard"
          />
        </>
      )
    case 'detail-card':
      return (
        <>
          {block.rows.map((row, i) => {
            const set = (changes: Partial<typeof row>) => onChange({ ...block, rows: replaceAt(block.rows, i, changes) })
            return (
              <Item
                key={i}
                title={`Row ${i + 1}`}
                onRemove={() => onChange({ ...block, rows: block.rows.filter((_, index) => index !== i) })}
              >
                <Field label="Emoji" value={row.emoji} onChange={(emoji) => set({ emoji })} />
                <Field label="Label" value={row.label} onChange={(label) => set({ label })} />
                <Field label="Value" value={row.value} onChange={(value) => set({ value })} />
              </Item>
            )
          })}
          <AddButton
            onClick={() =>
              onChange({ ...block, rows: [...block.rows, { emoji: '📌', label: 'Label', value: 'Value' }] })
            }
          >
            Add a row
          </AddButton>
        </>
      )
    case 'feature-grid':
      return (
        <>
          <Field
            label="Title above (optional)"
            value={block.sectionLabel || ''}
            onChange={(sectionLabel) => onChange({ ...block, sectionLabel: sectionLabel || undefined })}
          />
          {block.features.map((feature, i) => {
            const set = (changes: Partial<typeof feature>) =>
              onChange({ ...block, features: replaceAt(block.features, i, changes) })
            return (
              <Item
                key={i}
                title={`Feature ${i + 1}`}
                onRemove={() => onChange({ ...block, features: block.features.filter((_, index) => index !== i) })}
              >
                <Field label="Emoji" value={feature.emoji} onChange={(emoji) => set({ emoji })} />
                <Field label="Title" value={feature.title} onChange={(title) => set({ title })} />
                <LongField
                  label="Description"
                  value={feature.description}
                  onChange={(description) => set({ description })}
                />
              </Item>
            )
          })}
          <AddButton
            onClick={() =>
              onChange({
                ...block,
                features: [...block.features, { emoji: '📖', title: 'Feature', description: 'Description' }],
              })
            }
          >
            Add a feature
          </AddButton>
        </>
      )
    case 'two-column':
      return (
        <>
          <Field
            label="Title above (optional)"
            value={block.sectionLabel || ''}
            onChange={(sectionLabel) => onChange({ ...block, sectionLabel: sectionLabel || undefined })}
          />
          {block.columns.map((column, i) => {
            const set = (changes: Partial<typeof column>) =>
              onChange({ ...block, columns: replaceAt(block.columns, i, changes) as TwoColumnBlock['columns'] })
            return (
              <Item key={i} title={i === 0 ? 'Left' : 'Right'}>
                <Field label="Badge" value={column.badge} onChange={(badge) => set({ badge })} />
                <ColorField value={column.badgeColor} onChange={(badgeColor) => set({ badgeColor })} />
                <Field label="Title" value={column.title} onChange={(title) => set({ title })} />
                <LongField
                  label="Description"
                  value={column.description}
                  onChange={(description) => set({ description })}
                />
                <Field label="Link" value={column.linkText} onChange={(linkText) => set({ linkText })} />
                <Field label="Link opens" value={column.linkUrl} onChange={(linkUrl) => set({ linkUrl })} />
              </Item>
            )
          })}
        </>
      )
    case 'stats-row':
      return block.stats.map((stat, i) => {
        const set = (changes: Partial<typeof stat>) =>
          onChange({ ...block, stats: replaceAt(block.stats, i, changes) as StatsRowBlock['stats'] })
        return (
          <Item key={i} title={`Number ${i + 1}`}>
            <Field label="Emoji" value={stat.emoji} onChange={(emoji) => set({ emoji })} />
            <Field label="Value" value={stat.value} onChange={(value) => set({ value })} />
            <Field label="Label" value={stat.label} onChange={(label) => set({ label })} />
          </Item>
        )
      })
    case 'scripture':
      return (
        <>
          <Field label="Title" value={block.label} onChange={(label) => onChange({ ...block, label })} />
          <LongField label="Scripture" value={block.text} onChange={(text) => onChange({ ...block, text })} />
          <Field label="Reference" value={block.reference} onChange={(reference) => onChange({ ...block, reference })} />
        </>
      )
    default:
      return <p className="text-ink-muted">A plain line. There is nothing to change.</p>
  }
}
