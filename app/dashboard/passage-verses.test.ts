import { toPassageVerses } from './passage-verses'

it('turns line break tags into line breaks and drops other tags', () => {
  const [verse] = toPassageVerses([{ verseNumber: 1, text: 'The <i>LORD</i> is my shepherd;<br/> I shall not want.</br>' }])
  expect(verse.text).toBe('The LORD is my shepherd;\nI shall not want.')
})
