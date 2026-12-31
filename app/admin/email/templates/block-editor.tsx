'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react'
import Button from '@/components/Button/Button'
import Dialog from '@/components/Dialog/Dialog'
import EmailPreview from '@/components/EmailPreview/EmailPreview'
import { BLOCK_REGISTRY, type EmailBlock } from '@/utils/email/blocks'
import { composeEmail, decomposeEmail } from '@/utils/email/compose'
import { BlockConfigPanel } from './block-config-panel'
import { BlockPalette } from './block-palette'
import { BLOCK_PRESETS, type BlockPreset } from './block-presets'

function blockSummary(block: EmailBlock): string {
  switch (block.type) {
    case 'badge':
      return block.text
    case 'hero':
      return block.heading
    case 'primary-cta':
      return block.label
    case 'detail-card':
      return `${block.rows.length} ${block.rows.length === 1 ? 'row' : 'rows'}`
    case 'feature-grid':
      return `${block.features.length} ${block.features.length === 1 ? 'feature' : 'features'}`
    case 'two-column':
      return `${block.columns[0].title} / ${block.columns[1].title}`
    case 'stats-row':
      return block.stats.map((stat) => stat.label).join(', ')
    case 'scripture':
      return block.reference
    case 'divider':
      return 'A plain line'
    default:
      return ''
  }
}

const iconButton =
  'flex h-11 w-11 shrink-0 items-center justify-center rounded-control text-ink-muted hover:bg-accent-wash hover:text-ink focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-30'

function PresetList({ onChoose }: { onChoose: (preset: BlockPreset) => void }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {BLOCK_PRESETS.map((preset) => (
        <li key={preset.name}>
          <button
            type="button"
            onClick={() => onChoose(preset)}
            className="h-full w-full rounded-control border border-rule-strong bg-surface p-4 text-left hover:bg-accent-wash focus-visible:outline-2 focus-visible:outline-accent"
          >
            <span className="block font-semibold">{preset.name}</span>
            <span className="block text-ink-muted">{preset.description}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}

interface BlockEditorProps {
  /** An email made of blocks. Anything else opens as an empty one. */
  initialContent: string
  /** Called with the finished HTML, only when the person changes something. */
  onChange: (html: string) => void
}

export function BlockEditor({ initialContent, onChange }: BlockEditorProps) {
  const [blocks, setBlocks] = useState<EmailBlock[]>(() => decomposeEmail(initialContent) ?? [])
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const [dialog, setDialog] = useState<'blocks' | 'presets' | null>(null)

  const change = (next: EmailBlock[]) => {
    setBlocks(next)
    onChange(next.length > 0 ? composeEmail(next) : '')
  }

  const move = (index: number, by: 1 | -1) => {
    const next = [...blocks]
    ;[next[index], next[index + by]] = [next[index + by], next[index]]
    change(next)
    setOpenIndex(null)
  }

  const loadPreset = (preset: BlockPreset) => {
    const isBlank = preset.blocks.length === 0
    // Nothing is replaced until there is something to replace it with
    if (!isBlank || blocks.length > 0) change(JSON.parse(JSON.stringify(preset.blocks)) as EmailBlock[])
    setOpenIndex(null)
    setDialog(isBlank ? 'blocks' : null)
  }

  return (
    <div className="md:grid md:grid-cols-2">
      <div className="min-w-0 space-y-2 bg-page p-2 sm:p-4">
        {blocks.length === 0 ? (
          <>
            <p className="px-1 py-2 font-semibold">Start from</p>
            <PresetList onChoose={loadPreset} />
          </>
        ) : (
          <>
            <ol className="space-y-2">
              {blocks.map((block, index) => {
                const name = BLOCK_REGISTRY.find((entry) => entry.type === block.type)?.name ?? block.type
                const isOpen = openIndex === index
                return (
                  <li key={`${block.type}-${index}`} className="rounded-control bg-surface">
                    <div className="flex items-center">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenIndex(isOpen ? null : index)}
                        className="min-h-14 min-w-0 flex-1 rounded-control px-3 py-2 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
                      >
                        <span className="block font-semibold">{name}</span>
                        <span className="block truncate text-sm text-ink-muted">{blockSummary(block)}</span>
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${name} up`}
                        disabled={index === 0}
                        onClick={() => move(index, -1)}
                        className={iconButton}
                      >
                        <ChevronUp aria-hidden="true" className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${name} down`}
                        disabled={index === blocks.length - 1}
                        onClick={() => move(index, 1)}
                        className={iconButton}
                      >
                        <ChevronDown aria-hidden="true" className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${name}`}
                        onClick={() => {
                          change(blocks.filter((_, i) => i !== index))
                          setOpenIndex(null)
                        }}
                        className={iconButton}
                      >
                        <Trash2 aria-hidden="true" className="h-5 w-5" />
                      </button>
                    </div>
                    {isOpen && (
                      <div className="border-t border-rule p-3">
                        <BlockConfigPanel
                          block={block}
                          onChange={(updated) => change(blocks.map((item, i) => (i === index ? updated : item)))}
                        />
                      </div>
                    )}
                  </li>
                )
              })}
            </ol>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button variant="secondary" onClick={() => setDialog('blocks')}>
                <Plus aria-hidden="true" className="h-5 w-5" />
                Add a block
              </Button>
              <Button variant="quiet" onClick={() => setDialog('presets')}>
                Start again
              </Button>
            </div>
          </>
        )}
      </div>

      {/* Phones have the Preview tab instead */}
      <div className="hidden min-w-0 border-l border-rule p-4 md:block">
        {blocks.length > 0 ? (
          <EmailPreview html={composeEmail(blocks)} title="Live preview" />
        ) : (
          <p className="text-ink-muted">Your email shows here as you build it.</p>
        )}
      </div>

      {dialog === 'blocks' && (
        <BlockPalette
          onSelect={(block) => {
            change([...blocks, block])
            setOpenIndex(blocks.length)
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === 'presets' && (
        <Dialog
          title="Start again"
          description="This replaces every block in the email."
          onClose={() => setDialog(null)}
        >
          <PresetList onChoose={loadPreset} />
        </Dialog>
      )}
    </div>
  )
}
