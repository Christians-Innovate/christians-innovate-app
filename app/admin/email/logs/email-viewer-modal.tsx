'use client'

import Dialog from '@/components/Dialog/Dialog'
import EmailPreview from '@/components/EmailPreview/EmailPreview'
import Message from '@/components/Message/Message'
import type { EmailLog } from '@/utils/email/types'
import { formatSentAt, STATUS } from './status'

export function EmailViewerModal({ log, onClose }: { log: EmailLog; onClose: () => void }) {
  return (
    <Dialog title={log.subject} description={`To ${log.recipient_email}`} onClose={onClose} size="lg">
      <dl className="mb-5 grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {[
          ['Status', STATUS[log.status]?.label ?? log.status],
          ['When', formatSentAt(log.sent_at)],
          ['Template', log.template_key || 'None'],
          ['Resend ID', log.resend_id || 'None'],
        ].map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-sm text-ink-muted">{label}</dt>
            <dd className="font-semibold break-words">{value}</dd>
          </div>
        ))}
      </dl>
      {log.error_message && <Message className="mb-5">{log.error_message}</Message>}
      {log.body_html ? (
        <EmailPreview html={log.body_html} title={log.subject} />
      ) : (
        <p className="text-ink-muted">The words of this email were not saved.</p>
      )}
      {log.body_text && (
        <details className="mt-4">
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-accent">
            Show the plain text version
          </summary>
          <pre className="font-sans break-words whitespace-pre-wrap">{log.body_text}</pre>
        </details>
      )}
    </Dialog>
  )
}
