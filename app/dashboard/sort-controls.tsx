'use client'

type SortOption = 'newest' | 'oldest' | 'day-asc' | 'day-desc'

interface SortControlsProps {
  currentSort: SortOption
  onSortChange: (sort: SortOption) => void
}

export function SortControls({ currentSort, onSortChange }: SortControlsProps) {
  return (
    <label className="mb-4 flex items-center gap-3 px-2">
      <span className="text-ink-muted">Sort by</span>
      <select
        value={currentSort}
        onChange={(event) => onSortChange(event.target.value as SortOption)}
        className="min-h-11 min-w-0 flex-1 rounded-control border border-rule-strong bg-surface px-3 text-base sm:flex-none font-semibold focus-visible:outline-2 focus-visible:outline-accent"
      >
        <option value="day-asc">First day first</option>
        <option value="day-desc">Last day first</option>
        <option value="newest">Newest added</option>
        <option value="oldest">Oldest added</option>
      </select>
    </label>
  )
}
