'use client'

import { useState } from 'react'
import { RefreshCw, Mail, UserCheck, UserX, ExternalLink } from 'lucide-react'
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
    <div className="space-y-6">
      {/* Stats */}
      <dl className="grid grid-cols-2 gap-6 rounded-panel bg-surface p-6 sm:grid-cols-4 sm:px-8">
        {[
          ['App members', appMemberCount],
          ['Outside contacts', contacts.length],
          ['Subscribed', subscribed.length],
          ['Synced to Resend', synced.length],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse justify-end">
            <dt className="text-ink-muted">{label}</dt>
            <dd className="text-4xl font-bold tracking-tight tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      {/* Sync button + result */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-muted">
          Total mailing list: <strong>{appMemberCount + subscribed.length}</strong> recipients
          ({appMemberCount} app members + {subscribed.length} external)
        </p>
        <button
          onClick={handleSync}
          disabled={syncing}
          className="flex items-center gap-2 px-4 py-2 bg-accent text-white text-sm font-semibold rounded-control hover:bg-accent-hover disabled:opacity-50 transition"
        >
          <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
          {syncing ? 'Syncing…' : 'Sync to Resend'}
        </button>
      </div>

      {syncResult && (
        <div
          className={`rounded-control border p-4 text-sm ${syncResult.success
            ? 'bg-success-wash border-success/40 text-success'
            : 'bg-danger-wash border-danger/40 text-danger'
            }`}
        >
          {syncResult.success ? (
            <>
              Sync complete —{' '}
              <strong>{syncResult.total}</strong> contacts pushed to Resend
              (app: {syncResult.appSynced} synced / {syncResult.appFailed} failed,
              external: {syncResult.externalSynced} synced / {syncResult.externalFailed} failed)
            </>
          ) : (
            <>{syncResult.error}</>
          )}
        </div>
      )}

      {/* Table */}
      {contacts.length === 0 ? (
        <div className="bg-page border border-dashed border-rule-strong rounded-panel p-10 text-center">
          <Mail className="w-8 h-8 text-ink-muted mx-auto mb-3" />
          <p className="text-ink-muted font-medium">No external contacts yet</p>
          <p className="text-sm text-ink-muted mt-1">
            Add contacts via the Supabase dashboard →{' '}
            <code className="bg-accent-wash px-1 rounded">public.external_contacts</code>
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-panel bg-surface">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left">
                <th className="px-4 py-3 font-medium text-ink-muted">Contact</th>
                <th className="px-4 py-3 font-medium text-ink-muted">Status</th>
                <th className="px-4 py-3 font-medium text-ink-muted hidden sm:table-cell">Synced</th>
                <th className="px-4 py-3 font-medium text-ink-muted hidden md:table-cell">Added</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {contacts.map((contact) => {
                const name = [contact.first_name, contact.last_name].filter(Boolean).join(' ')
                return (
                  <tr key={contact.id} className="hover:bg-accent-wash transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-medium text-ink">{name || '—'}</div>
                      <div className="text-ink-muted text-xs">{contact.email}</div>
                      {contact.notes && (
                        <div className="text-ink-muted text-xs italic mt-0.5">{contact.notes}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {contact.is_unsubscribed ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-danger bg-danger-wash px-2 py-1 rounded-full">
                          <UserX className="w-3 h-3" /> Unsubscribed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-success bg-success-wash px-2 py-1 rounded-full">
                          <UserCheck className="w-3 h-3" /> Subscribed
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      {contact.resend_contact_id ? (
                        <span className="text-xs text-accent bg-accent-wash px-2 py-1 rounded-full font-medium">
                          Resend
                        </span>
                      ) : (
                        <span className="text-xs text-ink-muted">Not synced</span>
                      )}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-ink-muted text-xs">
                      {new Date(contact.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-ink-muted">
        <ExternalLink className="w-3 h-3 inline mr-1" />
        Manage contacts directly in the{' '}
        <a
          href="https://supabase.com/dashboard"
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent underline underline-offset-2"
        >
          Supabase dashboard
        </a>{' '}
        under <code className="bg-accent-wash px-1 rounded">public.external_contacts</code>.
      </p>
    </div>
  )
}
