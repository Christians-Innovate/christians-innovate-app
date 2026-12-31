'use client'

import { useState } from 'react'
import { Upload } from 'lucide-react'
import Button, { buttonClasses } from '@/components/Button/Button'
import Message from '@/components/Message/Message'
import SegmentedControl from '@/components/SegmentedControl/SegmentedControl'
import SelectField from '@/components/SelectField/SelectField'
import TextField from '@/components/TextField/TextField'
import { createResource, uploadResourceFile } from './actions'

const CATEGORIES = [
  'Tools',
  'Documents',
  'Templates',
  'Guides',
  'Books',
  'Videos',
  'Podcasts',
  'Other'
]

export function ResourceUploadForm() {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [resourceType, setResourceType] = useState<'file' | 'link'>('file')
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[0])
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    // Lets the same file be picked again after it is removed
    e.target.value = ''
    if (!file) return

    setUploading(true)
    setError(null)

    const formData = new FormData()
    formData.append('file', file)

    const result = await uploadResourceFile(formData)

    if (result.error) {
      setError(result.error)
    } else if (result.fileUrl) {
      setUploadedFileUrl(result.fileUrl)
      setFileName(file.name)
    }

    setUploading(false)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    formData.set('category', selectedCategory)

    if (resourceType === 'file') {
      if (!uploadedFileUrl) {
        setError('Please choose a file first')
        setLoading(false)
        return
      }
      formData.set('file_url', uploadedFileUrl)
      formData.delete('external_url')
    } else {
      formData.delete('file_url')
    }

    const result = await createResource(formData)

    if (result.error) {
      setError(result.error)
      setLoading(false)
    } else {
      setLoading(false)
      resetForm()
    }
  }

  const resetForm = () => {
    setIsOpen(false)
    setUploadedFileUrl(null)
    setFileName(null)
    setSelectedCategory(CATEGORIES[0])
    setResourceType('file')
    setError(null)
  }

  if (!isOpen) {
    return <Button onClick={() => setIsOpen(true)}>Share a resource</Button>
  }

  return (
    <form onSubmit={handleSubmit} aria-labelledby="share-resource" className="space-y-5 rounded-panel bg-surface p-5 sm:p-8">
      <h2 id="share-resource" className="text-3xl font-bold tracking-tight">Share a resource</h2>
      <SegmentedControl
        label="What are you sharing?"
        value={resourceType}
        onChange={setResourceType}
        options={[
          { value: 'file', label: 'A file' },
          { value: 'link', label: 'A link' },
        ]}
      />
      <TextField label="Title" name="title" required maxLength={200} />
      <SelectField label="Category" value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
        {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
      </SelectField>

      {resourceType === 'link' ? (
        <TextField
          label="Web address"
          name="external_url"
          type="url"
          inputMode="url"
          autoCapitalize="none"
          required
          placeholder="https://"
        />
      ) : uploadedFileUrl ? (
        <div className="flex items-center justify-between gap-3 rounded-control bg-page py-1.5 pr-1.5 pl-4">
          <span className="min-w-0 font-semibold break-words">{fileName}</span>
          <Button
            variant="quiet"
            onClick={() => {
              setUploadedFileUrl(null)
              setFileName(null)
            }}
          >
            Remove
          </Button>
        </div>
      ) : (
        <div>
          <label
            className={`${buttonClasses('secondary')} w-full cursor-pointer has-disabled:cursor-wait has-disabled:opacity-50 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent sm:w-auto`}
          >
            <Upload aria-hidden="true" className="h-5 w-5" />
            {uploading ? 'Uploading…' : 'Choose a file'}
            <input
              type="file"
              onChange={handleFileUpload}
              disabled={uploading}
              className="sr-only"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.jpg,.jpeg,.png,.gif,.webp,.zip"
            />
          </label>
          <p className="mt-1.5 text-sm text-ink-muted">Documents, spreadsheets, slides, pictures or ZIP, up to 50 MB.</p>
        </div>
      )}

      <TextField
        label="Why it helped (optional)"
        name="description"
        multiline
        rows={4}
        maxLength={2000}
        hint="You can use Markdown for lists, links and bold text."
      />

      {error && <Message>{error}</Message>}
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button type="submit" disabled={uploading || (resourceType === 'file' && !uploadedFileUrl)} pendingLabel={loading && 'Sharing…'}>
          Share resource
        </Button>
        <Button variant="quiet" onClick={resetForm}>Cancel</Button>
      </div>
    </form>
  )
}
