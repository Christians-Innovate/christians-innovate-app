'use client'

import { useState } from 'react'
import LocalTime from '@/components/LocalTime/LocalTime'
import SelectField from '@/components/SelectField/SelectField'
import type { EmailLog } from '@/utils/email/types'
import { StatList } from '../../stat-list'
import { EmailViewerModal } from './email-viewer-modal'
import { formatSentAt, STATUS } from './status'

export function EmailLogsList({ logs }: { logs: EmailLog[] }) {
  const [statusFilter, setStatusFilter] = useState('all')
  const [templateFilter, setTemplateFilter] = useState('all')
  const [selectedLog, setSelectedLog] = useState<EmailLog | null>(null)

  const templateKeys = [...new Set(logs.map((log) => log.template_key).filter((key) => key !== null && key !== ''))]
  const shown = logs.filter(
    (log) =>
      (statusFilter === 'all' || log.status === statusFilter) &&
      (templateFilter === 'all' || log.template_key === templateFilter),
  )
  const count = (status: string) => logs.filter((log) => log.status === status).length

  return (
    <div className="space-y-2 sm:space-y-4">
      <StatList
        stats={[
          ['Emails', logs.length],
          ['Sent', count('sent')],
          ['Failed', count('failed')],
          ['Waiting', count('pending')],
        ]}
      />

      <section aria-label="Emails" className="overflow-hidden rounded-panel bg-surface">
        <div className="grid gap-3 border-b border-rule p-5 sm:grid-cols-2 sm:px-8">
          <SelectField label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All</option>
            {Object.entries(STATUS).map(([value, { label }]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectField>
          <SelectField label="Template" value={templateFilter} onChange={(e) => setTemplateFilter(e.target.value)}>
            <option value="all">All</option>
            {templateKeys.map((key) => (
              <option key={key}>{key}</option>
            ))}
          </SelectField>
        </div>
        {shown.length === 0 && <p className="p-5 text-ink-muted sm:px-8">No emails here.</p>}
        <ul className="divide-y divide-rule">
          {shown.map((log) => (
            <li key={log.id}>
              <button
                type="button"
                onClick={() => setSelectedLog(log)}
                className="grid w-full gap-x-6 px-5 py-4 text-left hover:bg-accent-wash focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent sm:grid-cols-[1fr_auto] sm:px-8"
              >
                <span className="min-w-0 font-semibold break-words">{log.subject}</span>
                <span className={`font-semibold sm:text-right ${STATUS[log.status]?.className ?? ''}`}>
                  {STATUS[log.status]?.label ?? log.status}
                </span>
                <span className="min-w-0 break-all text-ink-muted">{log.recipient_email}</span>
                <LocalTime date={log.sent_at} format={formatSentAt} className="text-ink-muted sm:text-right" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      {selectedLog && <EmailViewerModal log={selectedLog} onClose={() => setSelectedLog(null)} />}
    </div>
  )
}
