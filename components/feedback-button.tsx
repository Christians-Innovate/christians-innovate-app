"use client"

import { usePathname } from 'next/navigation'
import { useEffect, useId, useState } from 'react'
import { ImagePlus, MessageSquareMore } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import Button, { buttonClasses } from './Button/Button'
import Dialog from './Dialog/Dialog'
import Message from './Message/Message'
import SegmentedControl from './SegmentedControl/SegmentedControl'
import TextField from './TextField/TextField'

const MAX_SCREENSHOT_BYTES = 5 * 1024 * 1024

/** Checks whether a preview URL uses the blob scheme. */
function isSafeBlobUrl(url: string | null): url is string {
  return typeof url === 'string' && /^blob:/.test(url)
}

const TYPES = [
  { value: 'bug', label: 'Problem' },
  { value: 'feature', label: 'Idea' },
  { value: 'general', label: 'Other' },
]

interface FeedbackButtonProps {
  userId?: string
  appSlug?: string
}

/** Renders the feedback launcher and opens the form with its optional user and app context. */
export function FeedbackButton({ userId, appSlug }: FeedbackButtonProps) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  // The launcher would sit on top of the Send button in a conversation
  if (pathname?.startsWith('/messages/')) return null

  return (
    <>
      {/* Room to scroll the end of a page clear of the button. */}
      <div aria-hidden="true" className="h-20" />
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Send feedback"
        className="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 flex h-12 min-w-12 items-center justify-center gap-2 rounded-full bg-ink text-white shadow-lg hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-5"
      >
        <MessageSquareMore aria-hidden="true" className="h-5 w-5" />
        <span className="hidden font-semibold sm:inline">Feedback</span>
      </button>

      {open && <FeedbackDialog onClose={() => setOpen(false)} userId={userId} appSlug={appSlug} />}
    </>
  )
}

/** Collects feedback and optionally uploads a screenshot before submitting it. */
function FeedbackDialog({ onClose, userId, appSlug }: { onClose: () => void; userId?: string; appSlug?: string }) {
  const formId = useId()
  const [type, setType] = useState('bug')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [email, setEmail] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [screenshot, setScreenshot] = useState<File | null>(null)
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  // Revoke blob URL when it is replaced, removed or the dialog closes, to prevent memory leaks
  useEffect(() => {
    return () => {
      if (screenshotPreview) URL.revokeObjectURL(screenshotPreview)
    }
  }, [screenshotPreview])

  /** Replaces the selected screenshot and its local preview URL. */
  function handleScreenshot(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    // Lets the same file be picked again after it is removed
    e.target.value = ''
    if (!file) return
    if (file.size > MAX_SCREENSHOT_BYTES) {
      setError('That picture is larger than 5 MB. Please choose a smaller one.')
      return
    }
    setError('')
    setScreenshot(file)
    setScreenshotPreview(URL.createObjectURL(file))
  }

  function removeScreenshot() {
    setScreenshot(null)
    setScreenshotPreview(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!body.trim()) return

    setSubmitting(true)
    setError('')

    try {
      let screenshotPath: string | null = null

      if (screenshot && userId) {
        setUploading(true)
        const supabase = createClient()
        const fileExt = screenshot.name.split('.').pop()
        const filePath = `${userId}/${Date.now()}.${fileExt}`

        const { error: uploadError } = await supabase.storage
          .from('feedback-screenshots')
          .upload(filePath, screenshot)

        if (uploadError) throw uploadError

        screenshotPath = filePath
        setUploading(false)
      }

      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim() || null,
          app_slug: appSlug || null,
          type,
          subject: subject.trim() || null,
          body: body.trim(),
          screenshot: screenshotPath,
          user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
          website: honeypot,
        }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Something went wrong.')
      }
      setSubmitted(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      setUploading(false)
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <Dialog title="Thank you" onClose={onClose} footer={<Button onClick={onClose}>Close</Button>}>
        <p role="status">We have your feedback, and we read every message.</p>
      </Dialog>
    )
  }

  return (
    <Dialog
      title="Send feedback"
      onClose={onClose}
      footer={
        <Button
          type="submit"
          form={formId}
          disabled={!body.trim()}
          pendingLabel={uploading ? 'Uploading picture…' : submitting && 'Sending…'}
        >
          Send feedback
        </Button>
      }
    >
      <form id={formId} onSubmit={handleSubmit} className="space-y-5">
        {/* Honeypot */}
        <input
          type="text"
          name="website"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          autoComplete="off"
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
        />

        {appSlug && <p className="text-ink-muted">About: {appSlug}</p>}

        <SegmentedControl label="What kind of feedback?" value={type} onChange={setType} options={TYPES} />
        <TextField label="Subject (optional)" value={subject} onChange={(e) => setSubject(e.target.value)} />
        <TextField
          label="Details"
          multiline
          rows={5}
          required
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={type === 'bug' ? 'What did you do, and what happened?' : undefined}
        />

        {userId && (
          <div>
            {isSafeBlobUrl(screenshotPreview) ? (
              <div className="flex items-center gap-3">
                {/* A local preview, which next/image cannot load */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={screenshotPreview}
                  alt="Your screenshot"
                  className="max-h-32 min-w-0 rounded-control border border-rule"
                />
                <Button variant="quiet" onClick={removeScreenshot}>Remove</Button>
              </div>
            ) : (
              <label
                className={`${buttonClasses('secondary')} cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent`}
              >
                <ImagePlus aria-hidden="true" className="h-5 w-5" />
                Add a screenshot
                <input type="file" accept="image/*" onChange={handleScreenshot} className="sr-only" />
              </label>
            )}
            <p className="mt-1.5 text-sm text-ink-muted">Optional. JPG, PNG or GIF, up to 5 MB.</p>
          </div>
        )}

        {!userId && (
          <TextField
            label="Email (optional, so we can reply)"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        )}

        {error && <Message>{error}</Message>}
      </form>
    </Dialog>
  )
}
