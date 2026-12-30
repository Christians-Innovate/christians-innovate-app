'use client'

import { X, Mail, Clock, User, CheckCircle, XCircle } from 'lucide-react'
import type { EmailLog } from '@/utils/email/types'

interface EmailViewerModalProps {
  log: EmailLog | null
  onClose: () => void
}

export function EmailViewerModal({ log, onClose }: EmailViewerModalProps) {
  if (!log) return null

  const statusIcon = {
    sent: <CheckCircle className="w-5 h-5 text-success" />,
    failed: <XCircle className="w-5 h-5 text-danger" />,
    pending: <Clock className="w-5 h-5 text-danger" />,
  }

  const statusColor = {
    sent: 'text-success bg-success-wash',
    failed: 'text-danger bg-danger-wash',
    pending: 'text-danger bg-caution-wash',
  }

  return (
    <div className="fixed inset-0 bg-ink/60 flex items-center justify-center z-50 p-4">
      <div className="bg-surface rounded-panel shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="border-b border-rule p-6 flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <Mail className="w-6 h-6 text-accent" />
              <h2 className="text-2xl sm:text-3xl tracking-tight font-bold text-ink">Email Details</h2>
            </div>
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${statusColor[log.status]}`}>
              {statusIcon[log.status]}
              {log.status.toUpperCase()}
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-ink-muted hover:text-ink-muted transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Email Metadata */}
          <div className="p-6 border-b border-rule bg-page">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <User className="w-5 h-5 text-ink-muted mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-ink-muted">Recipient</div>
                  <div className="text-sm text-ink font-mono">{log.recipient_email}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-ink-muted mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-ink-muted">Sent At</div>
                  <div className="text-sm text-ink">
                    {new Date(log.sent_at).toLocaleString()}
                  </div>
                </div>
              </div>
              {log.template_key && (
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-ink-muted mt-0.5" />
                  <div>
                    <div className="text-sm font-medium text-ink-muted">Template</div>
                    <div className="text-sm text-ink font-mono">{log.template_key}</div>
                  </div>
                </div>
              )}
              {log.resend_id && (
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-ink-muted mt-0.5" />
                  <div>
                    <div className="text-sm font-medium text-ink-muted">Resend ID</div>
                    <div className="text-sm text-ink font-mono truncate">{log.resend_id}</div>
                  </div>
                </div>
              )}
            </div>

            {/* Error Message */}
            {log.error_message && (
              <div className="mt-4 p-4 bg-danger-wash border border-danger/40 rounded-control">
                <div className="text-sm font-medium text-danger mb-1">Error Message</div>
                <div className="text-sm text-danger font-mono">{log.error_message}</div>
              </div>
            )}

            {/* Subject */}
            <div className="mt-4">
              <div className="text-sm font-medium text-ink-muted mb-1">Subject</div>
              <div className="text-base text-ink font-medium">{log.subject}</div>
            </div>
          </div>

          {/* Email Preview Tabs */}
          {log.body_html && (
            <div className="p-6">
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-ink">Email Preview</h3>
                <p className="text-sm text-ink-muted">This is how the email appeared to the recipient</p>
              </div>

              {/* HTML Preview */}
              <div className="border border-rule rounded-control overflow-hidden">
                <div className="bg-page border-b border-rule px-4 py-2">
                  <span className="text-sm font-medium text-ink">HTML Version</span>
                </div>
                <div className="bg-surface p-6">
                  <div
                    className="rich-text"
                    dangerouslySetInnerHTML={{ __html: log.body_html }}
                  />
                </div>
              </div>

              {/* Plain Text Preview */}
              {log.body_text && (
                <div className="mt-4 border border-rule rounded-control overflow-hidden">
                  <div className="bg-page border-b border-rule px-4 py-2">
                    <span className="text-sm font-medium text-ink">Plain Text Version</span>
                  </div>
                  <div className="bg-surface p-6">
                    <pre className="text-sm text-ink whitespace-pre-wrap font-sans">
                      {log.body_text}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          )}

          {!log.body_html && (
            <div className="p-6 text-center text-ink-muted">
              <Mail className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Email content was not saved for this log entry.</p>
              <p className="text-sm mt-1">
                This may be an older email sent before content logging was enabled.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-rule p-4 bg-page">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-ink text-white rounded-control hover:bg-ink transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
