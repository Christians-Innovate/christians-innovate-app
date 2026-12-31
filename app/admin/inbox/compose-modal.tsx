'use client'

import { useState } from 'react'
import Button from '@/components/Button/Button'
import CheckboxRow from '@/components/CheckboxRow/CheckboxRow'
import Dialog from '@/components/Dialog/Dialog'
import Message from '@/components/Message/Message'
import SelectField from '@/components/SelectField/SelectField'
import TextField from '@/components/TextField/TextField'
import { showToast } from '@/components/toast'
import type { SenderAddress } from '@/utils/email/scheduled-jobs'
import { useSaveForm } from '../use-save-form'
import { sendFromInbox } from './actions'

interface ComposeModalProps {
  onClose: () => void
  senderAddresses: SenderAddress[]
  replyTo?: { email: string; subject: string } | null
  userName: string
}

export default function ComposeModal({ onClose, senderAddresses, replyTo, userName }: ComposeModalProps) {
  const [sendAsMyself, setSendAsMyself] = useState(false)
  const [prefix, setPrefix] = useState('')
  const domain = senderAddresses[0]?.email_address.split('@')[1] || 'christiansinnovate.com'

  const { error, isSaving, handleSubmit } = useSaveForm(
    (data) => {
      if (sendAsMyself) data.set('from_email', `${prefix}@${domain}`)
      else data.set('from_name', '')
      data.set('send_as_myself', String(sendAsMyself))
      return sendFromInbox(data)
    },
    () => {
      showToast('Email sent')
      onClose()
    },
  )

  return (
    <Dialog
      title={replyTo ? 'Reply' : 'Write an email'}
      onClose={onClose}
      size="lg"
      footer={
        <Button type="submit" form="compose-form" pendingLabel={isSaving && 'Sending…'}>
          Send email
        </Button>
      }
    >
      <form id="compose-form" onSubmit={handleSubmit} className="space-y-4">
        {sendAsMyself ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Your address"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, ''))}
              autoCapitalize="none"
              autoCorrect="off"
              required
              hint={`Sends from ${prefix || 'yourname'}@${domain}`}
            />
            <TextField label="Your name" name="from_name" defaultValue={userName} required />
          </div>
        ) : (
          <SelectField label="From" name="from_email" required>
            {senderAddresses.map((address) => (
              <option key={address.id} value={address.email_address}>
                {address.display_name} ({address.email_address})
              </option>
            ))}
          </SelectField>
        )}
        <CheckboxRow
          label="Send from my own address"
          checked={sendAsMyself}
          onChange={(e) => setSendAsMyself(e.target.checked)}
        />
        <TextField
          label="To"
          name="to_email"
          type="email"
          inputMode="email"
          autoCapitalize="none"
          required
          defaultValue={replyTo?.email}
        />
        <TextField
          label="Subject"
          name="subject"
          required
          defaultValue={replyTo ? `Re: ${replyTo.subject.replace(/^re:\s*/i, '')}` : undefined}
        />
        <TextField label="Message" name="body" multiline rows={10} required />
        {error && <Message>{error}</Message>}
      </form>
    </Dialog>
  )
}
