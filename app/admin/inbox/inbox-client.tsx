'use client'

import { useState } from 'react'
import Button from '@/components/Button/Button'
import Dialog from '@/components/Dialog/Dialog'
import EmailPreview from '@/components/EmailPreview/EmailPreview'
import LocalTime from '@/components/LocalTime/LocalTime'
import type { InboxMessage, SenderAddress } from '@/utils/email/scheduled-jobs'
import { markAsRead } from './actions'
import ComposeModal from './compose-modal'

interface InboxClientProps {
  messages: InboxMessage[]
  senderAddresses: SenderAddress[]
  userName: string
}

type Compose = { replyTo: { email: string; subject: string } | null }

const formatDate = (date: string) =>
  new Date(date).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })

export default function InboxClient({ messages, senderAddresses, userName }: InboxClientProps) {
  const [compose, setCompose] = useState<Compose | null>(null)
  const [selected, setSelected] = useState<InboxMessage | null>(null)
  const unread = messages.filter((message) => !message.is_read).length

  const handleView = async (message: InboxMessage) => {
    setSelected(message)
    if (!message.is_read) await markAsRead(message.id)
  }

  return (
    <div className="space-y-2 sm:space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 px-3 pb-2 sm:px-0">
        <p className="text-ink-muted">
          {messages.length} {messages.length === 1 ? 'message' : 'messages'}, {unread} unread
        </p>
        <Button onClick={() => setCompose({ replyTo: null })}>Write an email</Button>
      </div>

      {messages.length === 0 ? (
        <div className="rounded-panel bg-surface p-5 sm:p-8">
          <h2 className="text-2xl font-bold tracking-tight">No messages yet</h2>
          <p className="mt-1 text-ink-muted">
            To receive email here, add a webhook in Resend for <strong>email.received</strong> that points to{' '}
            <code className="break-all">/api/webhooks/resend-inbound</code> on this site. The steps are in
            docs/RESEND_WEBHOOK_SETUP.md.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-rule overflow-hidden rounded-panel bg-surface">
          {messages.map((message) => (
            <li key={message.id}>
              <button
                type="button"
                onClick={() => handleView(message)}
                className="block w-full px-5 py-4 text-left hover:bg-accent-wash focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent sm:px-8"
              >
                <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <span className={`min-w-0 break-words ${message.is_read ? '' : 'font-bold'}`}>
                    {message.from_name || message.from_email}
                    {!message.is_read && <span className="ml-2 text-sm text-accent">New</span>}
                  </span>
                  <LocalTime date={message.received_at} format={formatDate} className="text-sm text-ink-muted" />
                </span>
                <span className="block font-semibold break-words">{message.subject || 'No subject'}</span>
                <span className="line-clamp-2 break-words text-ink-muted">{message.body_text || 'Open to read'}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {senderAddresses.length > 0 && (
        <section className="rounded-panel bg-surface p-5 sm:p-8">
          <h2 className="text-xl font-bold tracking-tight">Addresses you can send from</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {senderAddresses.map((address) => (
              <li key={address.id} className="min-w-0">
                <span className="block font-semibold">{address.display_name}</span>
                <span className="block break-all text-ink-muted">{address.email_address}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {selected && (
        <Dialog
          title={selected.subject || 'No subject'}
          description={`From ${selected.from_name ? `${selected.from_name}, ` : ''}${selected.from_email}`}
          onClose={() => setSelected(null)}
          size="lg"
          footer={
            <Button
              onClick={() => {
                setCompose({ replyTo: { email: selected.from_email, subject: selected.subject || 'No subject' } })
                setSelected(null)
              }}
            >
              Reply
            </Button>
          }
        >
          <p className="mb-4 text-sm break-all text-ink-muted">
            To {selected.to_email}, {formatDate(selected.received_at)}
          </p>
          {selected.body_html ? (
            <EmailPreview html={selected.body_html} title={selected.subject || 'Message'} />
          ) : (
            <p className="break-words whitespace-pre-wrap">{selected.body_text || 'This message is empty.'}</p>
          )}
        </Dialog>
      )}

      {compose && (
        <ComposeModal
          onClose={() => setCompose(null)}
          senderAddresses={senderAddresses}
          replyTo={compose.replyTo}
          userName={userName}
        />
      )}
    </div>
  )
}
