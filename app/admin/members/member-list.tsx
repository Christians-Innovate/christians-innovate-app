'use client'

import Avatar from '@/components/Avatar/Avatar'
import Button from '@/components/Button/Button'
import { toggleAdminStatus } from './actions'
import { useState } from 'react'
import LocalTime from '@/components/LocalTime/LocalTime'
import { showToast } from '@/components/toast'

type Member = {
  user_id: string
  full_name: string | null
  email: string
  avatar_url: string | null
  created_at: string
  ci_updates: boolean | null
  bible_year: boolean | null
  skill_share: boolean | null
  referral: string | null
  reading_plan_updates: boolean | null
  user_roles: Array<{
    is_admin: boolean
  }> | null
}

function escapeCSV(value: string | null | boolean | undefined): string {
  if (value === null || value === undefined) return ''
  const stringValue = String(value)
  if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
    return `"${stringValue.replace(/"/g, '""')}"`
  }
  return stringValue
}

function generateCSV(members: Member[]): string {
  const headers = [
    'Email',
    'Full Name',
    'Joined Date',
    'Is Admin',
    'CI Updates',
    'Bible in a Year',
    'Skill Share',
    'Reading Plan Updates',
    'Referral'
  ]

  const rows = members.map(member => [
    escapeCSV(member.email),
    escapeCSV(member.full_name),
    escapeCSV(new Date(member.created_at).toLocaleDateString()),
    escapeCSV(member.user_roles?.[0]?.is_admin || false),
    escapeCSV(member.ci_updates || false),
    escapeCSV(member.bible_year || false),
    escapeCSV(member.skill_share || false),
    escapeCSV(member.reading_plan_updates || false),
    escapeCSV(member.referral)
  ])

  return [headers.join(','), ...rows.map(row => row.join(','))].join('\n')
}

function downloadCSV(members: Member[]): void {
  const csv = generateCSV(members)
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const date = new Date().toISOString().split('T')[0]
  link.href = url
  link.download = `members-${date}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

async function copyEmailsToClipboard(members: Member[]): Promise<void> {
  const emails = members.map(m => m.email).join(', ')
  try {
    await navigator.clipboard.writeText(emails)
    showToast(`Copied ${members.length} email addresses`)
  } catch {
    showToast("The emails weren't copied. Try Export CSV.", 'error')
  }
}

export function MemberList({ members }: { members: Member[] }) {
  const [processingId, setProcessingId] = useState<string | null>(null)

  async function handleToggleAdmin(userId: string, currentStatus: boolean, userName: string) {
    const action = currentStatus ? 'Take admin access from' : 'Give admin access to'

    if (!confirm(`${action} ${userName}?`)) {
      return
    }

    setProcessingId(userId)
    const result = await toggleAdminStatus(userId, currentStatus)

    if (result?.error) {
      showToast(result.error, 'error')
    }

    setProcessingId(null)
  }

  if (members.length === 0) {
    return (
      <p className="rounded-panel bg-surface p-5 text-ink-muted sm:p-8">Nobody has signed up yet.</p>
    )
  }

  return (
    <div className="bg-surface rounded-panel overflow-hidden">
      <div className="px-5 pt-5 pb-3 sm:px-8 sm:pt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold tracking-tight">All members ({members.length})</h2>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => copyEmailsToClipboard(members)}>
            Copy emails
          </Button>
          <Button variant="secondary" size="sm" onClick={() => downloadCSV(members)}>
            Export CSV
          </Button>
        </div>
      </div>

      <div className="divide-y divide-rule">
        {members.map((member) => {
          const isAdmin = member.user_roles?.[0]?.is_admin || false
          const interests = [
            member.ci_updates && 'CI updates',
            member.bible_year && 'Bible in a Year',
            member.skill_share && 'Skill Share',
            member.reading_plan_updates && 'reading plan updates',
          ].filter(Boolean)

          return (
            <div key={member.user_id} className="px-5 sm:px-8 py-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <Avatar name={member.full_name || 'User'} src={member.avatar_url} size={48} />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold break-words">
                        {member.full_name || 'User'}
                      </h3>
                      {isAdmin && (
                        <p className="text-sm font-semibold text-accent">Admin</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1 text-ink-muted sm:pl-15">
                    <p className="break-all">{member.email}</p>
                    <p>
                      Joined <LocalTime date={member.created_at} format={(date) => new Date(date).toLocaleDateString('en-US', { dateStyle: 'medium' })} />
                      {member.referral && `, referred by ${member.referral}`}
                    </p>
                    {interests.length > 0 && <p>Signed up for {interests.join(', ')}</p>}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={processingId === member.user_id}
                    onClick={() => handleToggleAdmin(member.user_id, isAdmin, member.full_name || 'User')}
                  >
                    {isAdmin ? 'Remove admin' : 'Make admin'}
                  </Button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
