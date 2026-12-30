'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Plus, Edit, Trash2, Eye, EyeOff } from 'lucide-react'
import type { EmailTemplate } from '@/utils/email/types'
import {
  deleteTemplate,
  toggleTemplateActive,
} from './actions'

interface TemplateListProps {
  templates: EmailTemplate[]
}

export function TemplateList({ templates: initialTemplates }: TemplateListProps) {
  const [templates, setTemplates] = useState(initialTemplates)
  const [deletingTemplate, setDeletingTemplate] = useState<EmailTemplate | null>(
    null
  )

  const handleToggleActive = async (template: EmailTemplate) => {
    const result = await toggleTemplateActive(template.id, !template.is_active)
    if (result.success) {
      setTemplates((prev) =>
        prev.map((t) =>
          t.id === template.id ? { ...t, is_active: !t.is_active } : t
        )
      )
    }
  }

  const handleDelete = async (templateId: string) => {
    const result = await deleteTemplate(templateId)
    if (result.success) {
      setTemplates((prev) => prev.filter((t) => t.id !== templateId))
      setDeletingTemplate(null)
    }
  }

  return (
    <div>
      {/* Create Button */}
      <div className="mb-6 flex justify-end">
        <Link
          href="/admin/email/templates/new"
          className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-control hover:bg-accent-hover transition"
        >
          <Plus className="w-4 h-4" />
          Create Template
        </Link>
      </div>

      {/* Templates Grid */}
      {templates.length === 0 ? (
        <div className="text-center py-12 bg-surface rounded-panel">
          <p className="text-ink-muted mb-4">No email templates yet</p>
          <Link
            href="/admin/email/templates/new"
            className="text-accent hover:text-accent-hover font-medium"
          >
            Create your first template
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {templates.map((template) => (
            <div
              key={template.id}
              className="bg-surface rounded-panel p-4 transition"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-ink truncate">
                    {template.name}
                  </h3>
                  <p className="text-sm text-ink-muted font-mono">
                    {template.template_key}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {template.is_active ? (
                    <span className="px-2 py-1 bg-success-wash text-success text-xs font-medium rounded-full">
                      Active
                    </span>
                  ) : (
                    <span className="px-2 py-1 bg-accent-wash text-ink-muted text-xs font-medium rounded-full">
                      Inactive
                    </span>
                  )}
                </div>
              </div>

              {template.description && (
                <p className="text-sm text-ink-muted mb-3 line-clamp-2">
                  {template.description}
                </p>
              )}

              <div className="mb-3 text-sm text-ink-muted">
                <strong>Subject:</strong> {template.subject}
              </div>

              {template.variables && template.variables.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs text-ink-muted mb-1">Variables:</p>
                  <div className="flex flex-wrap gap-1">
                    {template.variables.slice(0, 3).map((variable) => (
                      <span
                        key={variable}
                        className="px-2 py-0.5 bg-accent-wash text-accent text-xs font-mono rounded"
                      >
                        {variable}
                      </span>
                    ))}
                    {template.variables.length > 3 && (
                      <span className="px-2 py-0.5 bg-accent-wash text-ink-muted text-xs rounded">
                        +{template.variables.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 pt-3 border-t border-rule">
                <Link
                  href={`/admin/email/templates/${template.id}/edit`}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm text-ink hover:bg-accent-wash rounded transition"
                >
                  <Edit className="w-4 h-4" />
                  Edit
                </Link>
                <button
                  onClick={() => handleToggleActive(template)}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm text-ink hover:bg-accent-wash rounded-control transition"
                >
                  {template.is_active ? (
                    <>
                      <EyeOff className="w-4 h-4" />
                      Deactivate
                    </>
                  ) : (
                    <>
                      <Eye className="w-4 h-4" />
                      Activate
                    </>
                  )}
                </button>
                <button
                  onClick={() => setDeletingTemplate(template)}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm text-danger hover:bg-danger-wash rounded-control transition ml-auto"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingTemplate && (
        <div className="fixed inset-0 bg-ink/60 flex items-center justify-center p-4 z-50">
          <div className="bg-surface rounded-panel max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-ink mb-4">
              Delete Template
            </h2>
            <p className="text-ink-muted mb-6">
              Are you sure you want to delete the template &ldquo;
              {deletingTemplate.name}&rdquo;? This action cannot be undone.
            </p>
            <div className="flex items-center gap-3 justify-end">
              <button
                onClick={() => setDeletingTemplate(null)}
                className="px-4 py-2 text-ink hover:bg-accent-wash rounded-control transition"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deletingTemplate.id)}
                className="px-4 py-2 bg-danger text-white rounded-control hover:opacity-90 transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
