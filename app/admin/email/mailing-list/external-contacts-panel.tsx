'use client'

import { useState } from 'react'
import Button from '@/components/Button/Button'
import LocalTime from '@/components/LocalTime/LocalTime'
import Message from '@/components/Message/Message'
import { StatList } from '../../stat-list'
import { syncContactsToResend } from './actions'

type ExternalContact = {
  id: string
  email: string
  first_name: string | null
  last_name: string | null
  is_unsubscribed: boolean
  resend_contact_id: string | null
  last_synced_at: string | null
  notes: string | null
  created_at: string
}

type SyncResult = {
  success: boolean
  appSynced?: number
  appFailed?: number
  externalSynced?: number
  externalFailed?: number
  total?: number
  error?: string
}

interface ExternalContactsPanelProps {
  contacts: ExternalContact[]
  appMemberCount: number
}

export function ExternalContactsPanel({ contacts, appMemberCount }: ExternalContactsPanelProps) {
  const [syncing, setSyncing] = useState(false)
  const [syncResult, setSyncResult] = useState<SyncResult | null>(null)

  const subscribed = contacts.filter((c) => !c.is_unsubscribed)
  const synced = contacts.filter((c) => c.resend_contact_id)

  async function handleSync() {
    setSyncing(true)
    setSyncResult(null)

    const result = await syncContactsToResend()
    setSyncResult(result)
    setSyncing(false)
  }

  return (
    <div className="space-y-2 sm:space-y-4">
      <StatList
        stats={[
          ['App members', appMemberCount],
          ['Outside contacts', contacts.length],
          ['Subscribed', subscribed.length],
          ['Synced to Resend', synced.length],
        ]}
      />

      <section className="space-y-4 rounded-panel bg-surface p-5 sm:p-8">
        <p>
          The list has <strong>{appMemberCount + subscribed.length}</strong> people: {appMemberCount} members and{' '}
          {subscribed.length} outside contacts.
        </p>
        <Button onClick={handleSync} pendingLabel={syncing && 'Syncing…'}>
          Sync to Resend
        </Button>
        {syncResult && (
          <Message tone={syncResult.success ? 'success' : 'error'}>
            {syncResult.success
              ? `Sent ${syncResult.total} contacts to Resend. Members: ${syncResult.appSynced} synced, ${syncResult.appFailed} failed. Outside contacts: ${syncResult.externalSynced} synced, ${syncResult.externalFailed} failed.`
              : syncResult.error}
          </Message>
        )}
      </section>

      <section className="overflow-hidden rounded-panel bg-surface">
        <h2 className="px-5 pt-5 pb-2 text-2xl font-bold tracking-tight sm:px-8 sm:pt-8">Outside contacts</h2>
        {contacts.length === 0 && <p className="px-5 text-ink-muted sm:px-8">Nobody yet.</p>}
        <ul className="divide-y divide-rule">
          {contacts.map((contact) => (
            <li key={contact.id} className="px-5 py-4 sm:px-8">
              <p className="font-semibold break-words">
                {[contact.first_name, contact.last_name].filter(Boolean).join(' ') || contact.email}
              </p>
              <p className="break-all text-ink-muted">{contact.email}</p>
              <p className="text-ink-muted">
                <span className={`font-semibold ${contact.is_unsubscribed ? 'text-danger' : 'text-success'}`}>
                  {contact.is_unsubscribed ? 'Unsubscribed' : 'Subscribed'}
                </span>
                , {contact.resend_contact_id ? 'synced to Resend' : 'not synced yet'}, added{' '}
                <LocalTime
                  date={contact.created_at}
                  format={(date) => new Date(date).toLocaleDateString('en-US', { dateStyle: 'medium' })}
                />
              </p>
              {contact.notes && <p className="mt-1 break-words">{contact.notes}</p>}
            </li>
          ))}
        </ul>
        <p className="border-t border-rule px-5 py-4 text-ink-muted sm:px-8">
          Add or change outside contacts in the{' '}
          <a
            href="https://supabase.com/dashboard"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-accent underline underline-offset-4"
          >
            Supabase dashboard
          </a>
          , in the external_contacts table.
        </p>
      </section>
    </div>
  )
}
