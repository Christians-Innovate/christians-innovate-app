'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Button from '@/components/Button/Button'
import EmailPreview from '@/components/EmailPreview/EmailPreview'
import Message from '@/components/Message/Message'
import SelectField from '@/components/SelectField/SelectField'
import TextField from '@/components/TextField/TextField'
import { composeEmail } from '@/utils/email/compose'
import type { SenderAddress } from '@/utils/email/scheduled-jobs'
import type { EmailTemplate } from '@/utils/email/types'
import { useSaveForm } from '../../use-save-form'
import { EmailEditor } from '../templates/email-editor'
import { insertAtCursor } from '../templates/insert-at-cursor'
import { VariablePicker } from '../templates/variable-picker'
import { getRecipientCount, sendBroadcast, sendTestEmail } from './actions'

const AUDIENCES = [
  { value: 'email_enabled', label: 'Members with email turned on', description: 'Recommended' },
  { value: 'all', label: 'Every member', description: 'Even those who turned email off' },
  { value: 'ci_updates', label: 'CI updates', description: 'Members who asked for community news' },
  { value: 'bible_year', label: 'Bible in a year', description: 'Members who asked about reading plans' },
  { value: 'skill_share', label: 'Skill share', description: 'Members who asked about sharing skills and workshops' },
]

interface BroadcastFormProps {
  templates: EmailTemplate[]
  senderAddresses: SenderAddress[]
}

const members = (count: number) => `${count} ${count === 1 ? 'member' : 'members'}`

export function BroadcastForm({ templates, senderAddresses }: BroadcastFormProps) {
  const [from, setFrom] = useState(
    (senderAddresses.find((s) => s.purpose === 'noreply') ?? senderAddresses[0])?.email_address ||
      'noreply@christiansinnovate.com',
  )
  const [audience, setAudience] = useState('email_enabled')
  const [recipientCount, setRecipientCount] = useState<number | null>(null)
  const [countFailed, setCountFailed] = useState(false)
  const [templateKey, setTemplateKey] = useState('custom')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState(() => composeEmail([{ type: 'hero', heading: 'Hello {{user.name}}', body: '' }]))
  const [sent, setSent] = useState<{ sent: number; failed: number; warning?: string } | null>(null)
  const [testEmail, setTestEmail] = useState('')
  const [isTesting, setIsTesting] = useState(false)
  const [testResult, setTestResult] = useState<{ success?: boolean; error?: string } | null>(null)
  const template = templates.find((t) => t.template_key === templateKey)

  useEffect(() => {
    // A slow answer for an earlier choice must not replace the count for this one
    let isCurrent = true
    getRecipientCount(audience)
      .then(({ count }) => {
        if (!isCurrent) return
        setRecipientCount(count ?? null)
        setCountFailed(count === undefined)
      })
      .catch(() => {
        if (isCurrent) setCountFailed(true)
      })
    return () => {
      isCurrent = false
    }
  }, [audience])

  const addContent = (data: FormData) => {
    data.set('template_id', templateKey)
    data.set('from_email', from)
    if (subject) data.set('custom_subject', subject)
    if (templateKey === 'custom') data.set('custom_body', body)
    return data
  }

  const { error, isSaving, handleSubmit } = useSaveForm(
    async (data) => {
      if (templateKey === 'custom' && !body.trim()) return { error: 'Add something to the email before sending.' }
      const result = await sendBroadcast(addContent(data))
      if ('success' in result && result.success) {
        setSent({ sent: result.sent || 0, failed: result.failed || 0, warning: result.warning })
      }
      return { error: result.error }
    },
    () => {},
  )

  const confirmAndSend = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!recipientCount) return
    setSent(null)
    if (confirm(`Send this email to ${members(recipientCount)} now? You can't take it back.`)) handleSubmit(event)
  }

  const handleTestSend = async () => {
    setTestResult(null)
    setIsTesting(true)
    const data = addContent(new FormData())
    data.set('test_email', testEmail)
    try {
      setTestResult(await sendTestEmail(data))
    } catch {
      setTestResult({ error: "The test wasn't sent. Please try again." })
    }
    setIsTesting(false)
  }

  return (
    <form onSubmit={confirmAndSend} className="space-y-2 sm:space-y-4">
      <section className="rounded-panel bg-surface p-5 sm:p-8">
        <h2 id="audience" className="mb-4 text-2xl font-bold tracking-tight">
          Who gets it
        </h2>
        <div role="radiogroup" aria-labelledby="audience" className="space-y-2">
          {AUDIENCES.map(({ value, label, description }) => (
            <label
              key={value}
              className="flex min-h-11 cursor-pointer items-start gap-3 rounded-control border border-rule-strong p-3 has-checked:border-accent has-checked:bg-accent-wash has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
            >
              <input
                type="radio"
                name="recipient_filter"
                value={value}
                checked={audience === value}
                onChange={() => {
                  setRecipientCount(null)
                  setCountFailed(false)
                  setAudience(value)
                }}
                className="mt-0.5 h-5 w-5 shrink-0 accent-accent outline-none"
              />
              <span>
                <span className="block font-semibold">{label}</span>
                <span className="block text-ink-muted">{description}</span>
              </span>
            </label>
          ))}
        </div>
      </section>

      <section className="space-y-4 rounded-panel bg-surface p-4 sm:p-8">
        <h2 className="text-2xl font-bold tracking-tight">The email</h2>
        <SelectField label="From" value={from} onChange={(e) => setFrom(e.target.value)}>
          {senderAddresses.map((address) => (
            <option key={address.id} value={address.email_address}>
              {address.display_name} ({address.email_address})
            </option>
          ))}
        </SelectField>
        <SelectField label="Template" value={templateKey} onChange={(e) => setTemplateKey(e.target.value)}>
          <option value="custom">Write my own</option>
          {templates.map((item) => (
            <option key={item.id} value={item.template_key}>
              {item.name}
            </option>
          ))}
        </SelectField>
        <div className="space-y-2">
          <TextField
            id="broadcast-subject"
            label={template ? 'Subject (optional)' : 'Subject'}
            required={!template}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            hint={template ? `Leave it empty to use "${template.subject}"` : undefined}
          />
          <VariablePicker onInsert={(variable) => setSubject(insertAtCursor('broadcast-subject', subject, variable))} />
        </div>
        {template ? (
          <EmailPreview html={template.body_html} title="Template preview" />
        ) : (
          <EmailEditor content={body} onChange={setBody} />
        )}
      </section>

      <section className="space-y-4 rounded-panel bg-surface p-5 sm:p-8">
        <h2 className="text-2xl font-bold tracking-tight">Try it first</h2>
        <TextField
          label="Send a test to"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          value={testEmail}
          onChange={(e) => {
            setTestEmail(e.target.value)
            setTestResult(null)
          }}
        />
        <Button
          variant="secondary"
          disabled={!testEmail}
          pendingLabel={isTesting && 'Sending…'}
          onClick={handleTestSend}
        >
          Send a test
        </Button>
        {testResult && (
          <Message tone={testResult.success ? 'success' : 'error'}>
            {testResult.success ? `We sent a test to ${testEmail}.` : testResult.error}
          </Message>
        )}
      </section>

      <div className="space-y-3 px-3 py-3 sm:px-0">
        {countFailed && <Message>We couldn&apos;t count the members. Reload the page to try again.</Message>}
        {error && <Message>{error}</Message>}
        {sent && (
          <Message tone="success">
            Sent to {members(sent.sent)}.{sent.failed > 0 && ` ${sent.failed} failed.`} {sent.warning}
          </Message>
        )}
        <Button
          type="submit"
          disabled={!recipientCount}
          pendingLabel={isSaving && 'Sending…'}
          className="w-full sm:w-auto"
        >
          {recipientCount !== null
            ? `Send to ${members(recipientCount)}`
            : countFailed
              ? 'Send'
              : 'Counting members…'}
        </Button>
      </div>
    </form>
  )
}
