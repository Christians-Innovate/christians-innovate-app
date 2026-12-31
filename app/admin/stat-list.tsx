/** A few numbers side by side. */
export function StatList({ stats }: { stats: [label: string, value: number][] }) {
  return (
    <dl className="grid grid-cols-2 gap-5 rounded-panel bg-surface p-5 sm:grid-cols-4 sm:p-8">
      {stats.map(([label, value]) => (
        <div key={label} className="flex flex-col-reverse justify-end">
          <dt className="text-ink-muted">{label}</dt>
          <dd className="text-4xl font-bold tracking-tight tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
