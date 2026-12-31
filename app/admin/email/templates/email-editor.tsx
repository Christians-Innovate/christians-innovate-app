'use client'

import { useState } from 'react'
import Button from '@/components/Button/Button'
import EmailPreview from '@/components/EmailPreview/EmailPreview'
import SegmentedControl from '@/components/SegmentedControl/SegmentedControl'
import TextField from '@/components/TextField/TextField'
import { decomposeEmail } from '@/utils/email/compose'
import { BlockEditor } from './block-editor'
import { insertAtCursor } from './insert-at-cursor'
import { VariablePicker } from './variable-picker'

type EditorMode = 'blocks' | 'html' | 'preview'

interface EmailEditorProps {
  content: string
  onChange: (html: string) => void
}

/** The block builder can only open emails it made itself. */
const isMadeOfBlocks = (html: string) => !html.trim() || decomposeEmail(html) !== null

export function EmailEditor({ content, onChange }: EmailEditorProps) {
  const [mode, setMode] = useState<EditorMode>(() => (isMadeOfBlocks(content) ? 'blocks' : 'html'))
  // Blocks are stored beside the HTML, so they don't see changes made to the HTML by hand
  const [isEditedByHand, setIsEditedByHand] = useState(false)
  const [isWarning, setIsWarning] = useState(false)

  const switchMode = (next: EditorMode) => {
    const wouldLoseHtml = next === 'blocks' && content.trim() !== '' && (isEditedByHand || !isMadeOfBlocks(content))
    setIsWarning(wouldLoseHtml)
    if (!wouldLoseHtml) setMode(next)
  }

  const changeHtml = (html: string) => {
    setIsEditedByHand(true)
    onChange(html)
  }

  return (
    <div className="overflow-hidden rounded-control border border-rule-strong">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule p-2">
        <SegmentedControl
          label="How to edit"
          value={mode}
          onChange={switchMode}
          options={[
            { value: 'blocks', label: 'Blocks' },
            { value: 'html', label: 'HTML' },
            { value: 'preview', label: 'Preview' },
          ]}
        />
        {mode === 'blocks' && <VariablePicker label="Copy a detail" />}
        {mode === 'html' && (
          <VariablePicker onInsert={(variable) => changeHtml(insertAtCursor('email-html', content, variable))} />
        )}
      </div>

      {isWarning && (
        <div role="alert" className="space-y-3 border-b border-rule bg-caution-wash p-4">
          <p>
            <strong>Blocks can&apos;t read HTML written by hand.</strong> If you go to blocks, your HTML is replaced as
            soon as you change something there.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setIsWarning(false)}>
              Keep my HTML
            </Button>
            <Button
              variant="quiet"
              onClick={() => {
                setIsWarning(false)
                setMode('blocks')
              }}
            >
              Go to blocks
            </Button>
          </div>
        </div>
      )}

      {mode === 'blocks' && (
        <BlockEditor
          initialContent={content}
          onChange={(html) => {
            setIsEditedByHand(false)
            onChange(html)
          }}
        />
      )}
      {mode === 'html' && (
        <div className="p-2 sm:p-4">
          <TextField
            id="email-html"
            label="Email HTML"
            labelHidden
            multiline
            rows={16}
            value={content}
            onChange={(e) => changeHtml(e.target.value)}
            spellCheck={false}
            autoCapitalize="none"
          />
        </div>
      )}
      {mode === 'preview' && (
        <div className="p-2 sm:p-4">
          {content ? (
            <EmailPreview html={content} title="Email preview" />
          ) : (
            <p className="p-2 text-ink-muted">Nothing to show yet.</p>
          )}
        </div>
      )}
    </div>
  )
}
