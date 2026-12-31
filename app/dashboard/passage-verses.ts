import type { IndividualVerse } from '@/utils/bible-api'

/** Readies verses for <Passage>: real line breaks, no leftover tags, and no unnumbered fragments. */
export function toPassageVerses(verses: IndividualVerse[]): IndividualVerse[] {
  return verses
    .filter((verse) => verse.verseNumber !== null)
    .map((verse) => ({
      ...verse,
      text: verse.text
        .replace(/<\/?br\s*\/?>/gi, '\n')
        .replace(/<\/?[a-z][^>]*>/gi, '')
        .replace(/ *\n */g, '\n')
        .trim(),
    }))
}
