export const STATUS: Record<string, { label: string; className: string }> = {
  sent: { label: 'Sent', className: 'text-success' },
  failed: { label: 'Failed', className: 'text-danger' },
  pending: { label: 'Waiting', className: 'text-ink-muted' },
}

export const formatSentAt = (date: string) =>
  new Date(date).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })
