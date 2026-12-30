'use client'

import { useState } from 'react'
import { CheckCircle, XCircle, Clock, Eye, Mail } from 'lucide-react'
import type { EmailLog } from '@/utils/email/types'
import { EmailViewerModal } from './email-viewer-modal'

interface EmailLogsListProps {
  logs: EmailLog[]
}

export function EmailLogsList({ logs: initialLogs }: EmailLogsListProps) {
  const [logs] = useState(initialLogs)
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [templateFilter, setTemplateFilter] = useState<string>('all')
  const [selectedLog, setSelectedLog] = useState<EmailLog | null>(null)

  // Get unique template keys for filtering
  const templateKeys = [...new Set(logs.map((log) => log.template_key).filter(Boolean))]

  // Filter logs
  const filteredLogs = logs.filter((log) => {
    if (statusFilter !== 'all' && log.status !== statusFilter) return false
    if (templateFilter !== 'all' && log.template_key !== templateFilter) return false
    return true
  })

  // Stats
  const stats = {
    total: logs.length,
    sent: logs.filter((l) => l.status === 'sent').length,
    failed: logs.filter((l) => l.status === 'failed').length,
    pending: logs.filter((l) => l.status === 'pending').length,
  }

  function formatDate(dateString: string) {
    const date = new Date(dateString)
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
  }

  function getStatusIcon(status: string) {
    switch (status) {
      case 'sent':
        return <CheckCircle className="w-5 h-5 text-success" />
      case 'failed':
        return <XCircle className="w-5 h-5 text-danger" />
      case 'pending':
        return <Clock className="w-5 h-5 text-danger" />
      default:
        return <Mail className="w-5 h-5 text-ink-muted" />
    }
  }

  function getStatusBadge(status: string) {
    switch (status) {
      case 'sent':
        return 'bg-success-wash text-success'
      case 'failed':
        return 'bg-danger-wash text-danger'
      case 'pending':
        return 'bg-caution-wash text-danger'
      default:
        return 'bg-accent-wash text-ink'
    }
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <dl className="grid grid-cols-2 gap-6 rounded-panel bg-surface p-6 sm:grid-cols-4 sm:px-8">
        {[
          ['Emails', stats.total],
          ['Sent', stats.sent],
          ['Failed', stats.failed],
          ['Pending', stats.pending],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse justify-end">
            <dt className="text-ink-muted">{label}</dt>
            <dd className="text-4xl font-bold tracking-tight tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      {/* Filters */}
      <div className="bg-surface rounded-panel p-4">
        <div className="flex flex-wrap gap-4">
          <div>
            <label htmlFor="filter-status" className="block text-sm font-medium text-ink mb-1">
              Status
            </label>
            <select
              id="filter-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-rule-strong rounded-control focus-visible:outline-2 focus-visible:outline-accent"
            >
              <option value="all">All Statuses</option>
              <option value="sent">Sent</option>
              <option value="failed">Failed</option>
              <option value="pending">Pending</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-template" className="block text-sm font-medium text-ink mb-1">
              Template
            </label>
            <select
              id="filter-template"
              value={templateFilter}
              onChange={(e) => setTemplateFilter(e.target.value)}
              className="px-3 py-2 border border-rule-strong rounded-control focus-visible:outline-2 focus-visible:outline-accent"
            >
              <option value="all">All Templates</option>
              {templateKeys.map((key) => (
                <option key={key} value={key || ''}>
                  {key || 'No Template'}
                </option>
              ))}
            </select>
          </div>

          {(statusFilter !== 'all' || templateFilter !== 'all') && (
            <div className="flex items-end">
              <button
                onClick={() => {
                  setStatusFilter('all')
                  setTemplateFilter('all')
                }}
                className="px-4 py-2 text-sm text-ink hover:bg-accent-wash rounded-control transition"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-surface rounded-panel overflow-hidden">
        {filteredLogs.length === 0 ? (
          <div className="text-center py-12 text-ink-muted">
            No email logs found
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-page border-b border-rule">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-ink-muted uppercase">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-ink-muted uppercase">
                    Recipient
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-ink-muted uppercase">
                    Subject
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-ink-muted uppercase">
                    Template
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-ink-muted uppercase">
                    Sent At
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-ink-muted uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-accent-wash">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(log.status)}
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(log.status)}`}
                        >
                          {log.status}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-ink">
                      {log.recipient_email}
                    </td>
                    <td className="px-4 py-3 text-sm text-ink max-w-xs truncate">
                      {log.subject}
                    </td>
                    <td className="px-4 py-3">
                      {log.template_key ? (
                        <span className="px-2 py-1 bg-accent-wash text-accent text-xs font-mono rounded">
                          {log.template_key}
                        </span>
                      ) : (
                        <span className="text-xs text-ink-muted">N/A</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-ink-muted">
                      {formatDate(log.sent_at)}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setSelectedLog(log)}
                        className="text-accent hover:text-accent-hover flex items-center gap-1"
                      >
                        <Eye className="w-4 h-4" />
                        <span className="text-sm">View</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Email Viewer Modal */}
      <EmailViewerModal log={selectedLog} onClose={() => setSelectedLog(null)} />
    </div>
  )
}
