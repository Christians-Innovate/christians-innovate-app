'use client'

import { useState, useRef } from 'react'
import { createPost } from './actions'
import Button from '@/components/Button/Button'
import SegmentedControl from '@/components/SegmentedControl/SegmentedControl'
import TextField from '@/components/TextField/TextField'

const TYPES = {
  launch: { cta: 'Post Launch Alert', option: 'Launch', title: 'What are you launching?', panel: 'bg-build', button: 'bg-build hover:brightness-95' },
  prayer: { cta: 'Post Prayer Request', option: 'Prayer', title: 'What can we pray for?', panel: 'bg-pray', button: 'bg-pray hover:brightness-95' },
  win: { cta: 'Share a Win', option: 'Win', title: 'What are you thankful for?', panel: 'bg-accent-wash', button: 'bg-surface hover:bg-accent-wash' },
}
type PostType = keyof typeof TYPES
const TYPE_NAMES = Object.keys(TYPES) as PostType[]

export function CreatePostForm() {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedType, setSelectedType] = useState<PostType>('prayer')
  const formRef = useRef<HTMLFormElement>(null)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    const result = await createPost(formData)

    if (result.error) {
      setError(result.error)
      setLoading(false)
    } else {
      formRef.current?.reset()
      setError(null)
      setLoading(false)
      setIsOpen(false)
    }
  }

  const openForm = (type: PostType) => {
    setSelectedType(type)
    setError(null)
    setIsOpen(true)
  }

  if (!isOpen) {
    return (
      <div className="grid gap-2 sm:grid-cols-3 sm:gap-3">
        {TYPE_NAMES.map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => openForm(type)}
            className={`min-h-14 rounded-control px-5 text-left text-lg font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:min-h-24 sm:rounded-panel sm:px-6 ${TYPES[type].button}`}
          >
            {TYPES[type].cta}
          </button>
        ))}
      </div>
    )
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      aria-labelledby="share-title"
      className={`space-y-5 rounded-panel p-5 sm:p-8 ${TYPES[selectedType].panel}`}
    >
      <h2 id="share-title" className="text-3xl font-bold tracking-tight">
        Share something
      </h2>
      <SegmentedControl
        label="Kind of post"
        value={selectedType}
        onChange={setSelectedType}
        options={TYPE_NAMES.map((type) => ({ value: type, label: TYPES[type].option }))}
      />
      <input type="hidden" name="type" value={selectedType} />
      <TextField label={TYPES[selectedType].title} name="title" required maxLength={200} />
      <TextField label="Tell us more" name="content" multiline required maxLength={2000} />
      {error && (
        <p role="alert" className="rounded-control bg-surface p-3 font-semibold text-danger">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" pendingLabel={loading && 'Posting'}>
          {TYPES[selectedType].cta}
        </Button>
        <Button variant="secondary" onClick={() => setIsOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
