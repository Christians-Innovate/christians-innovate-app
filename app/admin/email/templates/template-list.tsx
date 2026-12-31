'use client'

import { useState } from 'react'
import Link from 'next/link'
import Button, { buttonClasses } from '@/components/Button/Button'
import { showToast } from '@/components/toast'
import type { EmailTemplate } from '@/utils/email/types'
import { deleteTemplate, toggleTemplateActive } from './actions'

export function TemplateList({ templates: initialTemplates }: { templates: EmailTemplate[] }) {
  const [templates, setTemplates] = useState(initialTemplates)
  const [busy, setBusy] = useState<string | null>(null)

  const handleToggle = async (template: EmailTemplate) => {
    setBusy(`toggle ${template.id}`)
    const result = await toggleTemplateActive(template.id, !template.is_active)
    if (result.success) {
      setTemplates((prev) => prev.map((t) => (t.id === template.id ? { ...t, is_active: !t.is_active } : t)))
    } else {
      showToast(result.error || "The template wasn't changed.", 'error')
    }
    setBusy(null)
  }

  const handleDelete = async (template: EmailTemplate) => {
    if (!confirm(`Delete "${template.name}"? This cannot be undone.`)) return
    setBusy(`delete ${template.id}`)
    const result = await deleteTemplate(template.id)
    if (result.success) setTemplates((prev) => prev.filter((t) => t.id !== template.id))
    else showToast(result.error || "The template wasn't deleted.", 'error')
    setBusy(null)
  }

  return (
    <div className="space-y-2 sm:space-y-4">
      <div className="px-3 pb-2 sm:px-0">
        <Link href="/admin/email/templates/new" className={buttonClasses()}>
          Create a template
        </Link>
      </div>
      {templates.length === 0 && (
        <p className="rounded-panel bg-surface p-5 text-ink-muted sm:p-8">No templates yet.</p>
      )}
      <div className="grid gap-2 sm:gap-4 md:grid-cols-2">
        {templates.map((template) => (
          <article key={template.id} className="flex min-w-0 flex-col rounded-panel bg-surface p-5 sm:p-6">
            <p className={template.is_active ? 'font-semibold text-success' : 'text-ink-muted'}>
              {template.is_active ? 'Turned on' : 'Turned off'}
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight break-words">{template.name}</h2>
            <p className="text-sm break-all text-ink-muted">{template.template_key}</p>
            {template.description && <p className="mt-2 text-ink-muted">{template.description}</p>}
            <p className="mt-2 mb-4 break-words">Subject: {template.subject}</p>
            <div className="mt-auto flex flex-wrap items-center gap-1">
              <Link
                href={`/admin/email/templates/${template.id}/edit`}
                aria-label={`Edit ${template.name}`}
                className={`${buttonClasses('secondary', 'sm')} mr-1`}
              >
                Edit
              </Link>
              <Button
                variant="quiet"
                size="sm"
                pendingLabel={busy === `toggle ${template.id}` && 'Saving…'}
                onClick={() => handleToggle(template)}
                aria-label={`Turn ${template.is_active ? 'off' : 'on'} ${template.name}`}
              >
                {template.is_active ? 'Turn off' : 'Turn on'}
              </Button>
              <Button
                variant="quiet"
                size="sm"
                pendingLabel={busy === `delete ${template.id}` && 'Deleting…'}
                onClick={() => handleDelete(template)}
                aria-label={`Delete ${template.name}`}
              >
                Delete
              </Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
