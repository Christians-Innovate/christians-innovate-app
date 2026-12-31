'use client'

import { useEffect, useState } from 'react'
import { toPassageVerses } from './passage-verses'
import { getUserPreferredTranslation } from './user-preferences-actions'
import { getBibleVersesIndividually } from './verse-actions'

/** The first verse of the reading, large, in the member's own translation. Hidden if it can't be loaded. */
export function OpeningVerse({ reference }: { reference: string }) {
  const [verse, setVerse] = useState<{ text: string; source: string } | 'loading' | null>('loading')

  useEffect(() => {
    let isCurrent = true
    async function load() {
      const translation = await getUserPreferredTranslation()
      const result = await getBibleVersesIndividually(reference, translation)
      const first = toPassageVerses(result?.verses ?? [])[0]
      if (!isCurrent) return
      setVerse(
        first
          ? {
              text: first.text,
              source: `${first.bookName ?? reference} ${first.chapterNumber ?? ''}:${first.verseNumber}, ${translation}`,
            }
          : null,
      )
    }
    load().catch(() => isCurrent && setVerse(null))
    return () => {
      isCurrent = false
    }
  }, [reference])

  if (!verse) return null

  return (
    <figure className="min-h-44 rounded-panel bg-surface p-6 sm:p-10" aria-busy={verse === 'loading'}>
      {verse !== 'loading' && (
        <>
          <blockquote className="max-w-4xl font-scripture text-3xl leading-snug sm:text-4xl sm:leading-snug">
            {verse.text}
          </blockquote>
          <figcaption className="mt-4 text-ink-muted">{verse.source}</figcaption>
        </>
      )}
    </figure>
  )
}
