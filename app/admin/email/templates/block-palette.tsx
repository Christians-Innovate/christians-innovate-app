'use client'

import {
  Tag,
  Type,
  MousePointerClick,
  ListChecks,
  LayoutGrid,
  Columns2,
  BarChart3,
  BookOpen,
  Minus,
  X,
} from 'lucide-react'
import { BLOCK_REGISTRY, type EmailBlock } from '@/utils/email/blocks'

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Tag,
  Type,
  MousePointerClick,
  ListChecks,
  LayoutGrid,
  Columns2,
  BarChart3,
  BookOpen,
  Minus,
}

interface BlockPaletteProps {
  onSelect: (block: EmailBlock) => void
  onClose: () => void
}

export function BlockPalette({ onSelect, onClose }: BlockPaletteProps) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-surface rounded-panel w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-rule">
          <div>
            <h3 className="text-lg font-bold text-ink">Add Block</h3>
            <p className="text-sm text-ink-muted">Choose a content block to add</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-ink-muted hover:text-ink-muted hover:bg-accent-wash rounded-control transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 grid grid-cols-3 gap-3 max-h-[60vh] overflow-y-auto">
          {BLOCK_REGISTRY.map((entry) => {
            const Icon = ICON_MAP[entry.icon] || Tag
            return (
              <button
                key={entry.type}
                type="button"
                onClick={() => {
                  // Deep clone the default config so each inserted block is independent
                  const block = JSON.parse(
                    JSON.stringify(entry.defaultConfig)
                  ) as EmailBlock
                  onSelect(block)
                  onClose()
                }}
                className="flex flex-col items-center gap-2 p-4 rounded-panel border border-rule hover:border-rule hover:bg-accent-wash transition group text-center"
              >
                <div className="w-10 h-10 rounded-control bg-accent-wash group-hover:bg-accent-wash flex items-center justify-center transition">
                  <Icon className="w-5 h-5 text-ink-muted group-hover:text-accent-hover transition" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {entry.name}
                  </p>
                  <p className="text-xs text-ink-muted mt-0.5 leading-tight">
                    {entry.description}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
