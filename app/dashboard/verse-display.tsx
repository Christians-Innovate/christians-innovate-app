'use client'

import { useState, useEffect } from 'react'
import Passage from '@/components/Passage/Passage'
import SegmentedControl from '@/components/SegmentedControl/SegmentedControl'
import { toPassageVerses } from './passage-verses'
import { getBibleVersesIndividually } from './verse-actions'
import { getUserPreferredTranslation, saveUserPreferredTranslation } from './user-preferences-actions'
import type { TranslationKey, IndividualVerse } from '@/utils/bible-api'

interface VerseDisplayProps {
  reference: string
  translation?: TranslationKey
  showVersionSelector?: boolean
  showViewModeToggle?: boolean
  defaultViewMode?: 'paragraph' | 'verse-by-verse'
  usePreferredTranslation?: boolean
}

const AVAILABLE_VERSIONS: { value: TranslationKey; label: string }[] = [
  { value: 'KJV', label: 'King James Version' },
  { value: 'NKJV', label: 'New King James Version' },
  { value: 'ESV', label: 'English Standard Version' },
  { value: 'NIV', label: 'New International Version' },
  { value: 'NLT', label: 'New Living Translation' },
  { value: 'NASB', label: 'New American Standard Bible' },
  { value: 'MSG', label: 'The Message' },
]

export function VerseDisplay({
  reference,
  translation: initialTranslation = 'NLT',
  showVersionSelector = false,
  showViewModeToggle = false,
  defaultViewMode = 'verse-by-verse',
  usePreferredTranslation = false
}: VerseDisplayProps) {
  const [individualVerses, setIndividualVerses] = useState<IndividualVerse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [selectedVersion, setSelectedVersion] = useState<TranslationKey>(initialTranslation)
  const [viewMode, setViewMode] = useState<'paragraph' | 'verse-by-verse'>(defaultViewMode)

  // Load user's preferred translation on mount
  useEffect(() => {
    async function loadPreferredTranslation() {
      if (usePreferredTranslation) {
        const preferredTranslation = await getUserPreferredTranslation()
        setSelectedVersion(preferredTranslation)
      }
    }
    loadPreferredTranslation()
  }, [usePreferredTranslation])

  // Handle translation change and save preference
  const handleTranslationChange = async (newTranslation: TranslationKey) => {
    setSelectedVersion(newTranslation)
    if (usePreferredTranslation) {
      await saveUserPreferredTranslation(newTranslation)
    }
  }

  useEffect(() => {
    async function loadVerses() {
      setLoading(true)
      setError(false)

      try {
        // Fetch verses for the entire reference (supports comma-separated references)
        const individualResult = await getBibleVersesIndividually(reference, selectedVersion)

        if (individualResult) {
          setIndividualVerses(individualResult.verses)
        } else {
          setIndividualVerses([])
          setError(true)
        }
      } catch (err) {
        console.error('Error loading verses:', err)
        setError(true)
      } finally {
        setLoading(false)
      }
    }

    loadVerses()
  }, [reference, selectedVersion])

  const verses = toPassageVerses(individualVerses)

  return (
    <div>
      {(showVersionSelector || showViewModeToggle) && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-y border-rule py-3">
          {showVersionSelector && (
            <label className="w-full sm:w-auto">
              <span className="sr-only">Translation</span>
              <select
                value={selectedVersion}
                onChange={(e) => handleTranslationChange(e.target.value as TranslationKey)}
                className="min-h-11 w-full rounded-control bg-surface text-base font-semibold focus-visible:outline-2 focus-visible:outline-accent"
              >
                {AVAILABLE_VERSIONS.map((version) => (
                  <option key={version.value} value={version.value}>
                    {version.label}
                  </option>
                ))}
              </select>
            </label>
          )}
          {showViewModeToggle && (
            <SegmentedControl
              label="Layout"
              value={viewMode}
              onChange={setViewMode}
              options={[
                { value: 'verse-by-verse', label: 'Verses' },
                { value: 'paragraph', label: 'Paragraph' },
              ]}
            />
          )}
        </div>
      )}
      {loading && <p className="min-h-96 text-ink-muted">Loading {reference}</p>}
      {!loading && (error || verses.length === 0) && (
        <p role="alert" className="text-lg">
          We couldn&apos;t load {reference} in this translation. Try another translation, or refresh the page.
        </p>
      )}
      {!loading && !error && verses.length > 0 && (
        <Passage verses={verses} layout={viewMode === 'paragraph' ? 'paragraph' : 'verses'} />
      )}
    </div>
  )
}
