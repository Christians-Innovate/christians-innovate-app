'use client'

import Dialog from '@/components/Dialog/Dialog'
import { BLOCK_REGISTRY, type EmailBlock } from '@/utils/email/blocks'

interface BlockPaletteProps {
  onSelect: (block: EmailBlock) => void
  onClose: () => void
}

export function BlockPalette({ onSelect, onClose }: BlockPaletteProps) {
  return (
    <Dialog title="Add a block" onClose={onClose}>
      <ul className="-mx-2 divide-y divide-rule">
        {BLOCK_REGISTRY.map((entry) => (
          <li key={entry.type}>
            <button
              type="button"
              onClick={() => {
                // A copy, so that two blocks of the same kind can differ
                onSelect(JSON.parse(JSON.stringify(entry.defaultConfig)) as EmailBlock)
                onClose()
              }}
              className="w-full rounded-control px-2 py-3 text-left hover:bg-accent-wash focus-visible:outline-2 focus-visible:outline-accent"
            >
              <span className="block font-semibold">{entry.name}</span>
              <span className="block text-ink-muted">{entry.description}</span>
            </button>
          </li>
        ))}
      </ul>
    </Dialog>
  )
}
