'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Button, { buttonClasses } from '@/components/Button/Button'
import CheckboxRow from '@/components/CheckboxRow/CheckboxRow'
import Message from '@/components/Message/Message'
import TextField from '@/components/TextField/TextField'
import type { EmailTemplate } from '@/utils/email/types'
import { useSaveForm } from '../../use-save-form'
import { EmailEditor } from './email-editor'
import { insertAtCursor } from './insert-at-cursor'
import { VariablePicker } from './variable-picker'

interface TemplateFormProps {
  template?: EmailTemplate
  action: (formData: FormData) => Promise<{ error?: string; success?: boolean }>
}

export function TemplateForm({ template, action }: TemplateFormProps) {
  const router = useRouter()
  const [subject, setSubject] = useState(template?.subject || '')
  const [bodyHtml, setBodyHtml] = useState(template?.body_html || '')
  const { error, isSaving, handleSubmit } = useSaveForm(
    async (data) => {
      if (!bodyHtml.trim()) return { error: 'Add something to the email before saving.' }
      data.set('body_html', bodyHtml)
      return action(data)
    },
    () => router.push('/admin/email/templates'),
  )

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-panel bg-surface p-4 sm:p-8">
      {template ? (
        <input type="hidden" name="id" value={template.id} />
      ) : (
        <TextField
          label="Key"
          name="template_key"
          required
          autoCapitalize="none"
          autoCorrect="off"
          placeholder="daily-reminder"
          hint="How the app finds this template. You can't change it later."
        />
      )}
      <TextField label="Name" name="name" required defaultValue={template?.name} placeholder="Daily reading reminder" />
      <TextField
        label="Description (optional)"
        name="description"
        multiline
        rows={2}
        defaultValue={template?.description || undefined}
      />
      <div className="space-y-2">
        <TextField
          id="template-subject"
          label="Subject"
          name="subject"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Today's reading: {{day.scripture}}"
        />
        <VariablePicker onInsert={(variable) => setSubject(insertAtCursor('template-subject', subject, variable))} />
      </div>
      <section aria-labelledby="template-body">
        <h2 id="template-body" className="mb-1.5 text-sm font-semibold">
          Email
        </h2>
        <EmailEditor content={bodyHtml} onChange={setBodyHtml} />
      </section>
      <TextField
        label="Plain text version (optional)"
        name="body_text"
        multiline
        rows={5}
        defaultValue={template?.body_text || undefined}
        hint="For email apps that don't show HTML."
      />
      <CheckboxRow
        name="is_active"
        value="true"
        defaultChecked={template?.is_active !== false}
        label="Turned on"
        description="Only templates that are turned on can be sent."
      />
      {error && <Message>{error}</Message>}
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button type="submit" pendingLabel={isSaving && 'Saving…'}>
          Save template
        </Button>
        <Link href="/admin/email/templates" className={buttonClasses('quiet')}>
          Cancel
        </Link>
      </div>
    </form>
  )
}
