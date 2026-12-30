export interface PassageSpan {
  text: string;
  /** Words of Christ, set in red. */
  christ?: boolean;
}

export interface PassageVerse {
  verseNumber: number;
  chapterNumber?: number;
  bookName?: string;
  /** Plain text, or spans when part of the verse is the words of Christ. */
  text: string | PassageSpan[];
}

interface PassageProps {
  verses: PassageVerse[];
  /** `verses` hangs each number in the margin; `paragraph` runs the text together. */
  layout?: 'verses' | 'paragraph';
}

interface Section {
  book?: string;
  chapter?: number;
  verses: PassageVerse[];
}

/** Starts a new section whenever the book or chapter changes. */
function groupByChapter(verses: PassageVerse[]): Section[] {
  const sections: Section[] = [];
  for (const verse of verses) {
    const last = sections.at(-1);
    if (last && last.book === verse.bookName && last.chapter === verse.chapterNumber) {
      last.verses.push(verse);
    } else {
      sections.push({ book: verse.bookName, chapter: verse.chapterNumber, verses: [verse] });
    }
  }
  return sections;
}

function VerseText({ text }: Pick<PassageVerse, 'text'>) {
  if (typeof text === 'string') return text;
  return text.map((span, index) => (
    <span key={index} className={span.christ ? 'text-christ' : undefined}>
      {span.text}
    </span>
  ));
}

const Passage = ({ verses, layout = 'verses' }: PassageProps) => {
  const sections = groupByChapter(verses);

  return (
    <div className="max-w-measure font-scripture whitespace-pre-line text-scripture text-ink">
      {sections.map((section, index) => (
        <section key={index} className="mt-10 first:mt-0">
          {/* One chapter needs no heading: the page title already names it. */}
          {sections.length > 1 && (
            <h2 className="mb-5 font-title text-3xl font-bold tracking-tight">
              {[section.book, section.chapter].filter(Boolean).join(' ')}
            </h2>
          )}
          {layout === 'paragraph' ? (
            <p>
              {section.verses.map((verse) => (
                <span key={verse.verseNumber}>
                  <sup className="mr-1 font-ui text-xs font-semibold text-ink-muted">{verse.verseNumber}</sup>
                  <VerseText text={verse.text} />{' '}
                </span>
              ))}
            </p>
          ) : (
            <div className="space-y-3">
              {section.verses.map((verse) => (
                <p key={verse.verseNumber} className="grid grid-cols-[1.5rem_1fr] gap-x-3">
                  <span className="pt-0.5 text-right font-ui text-sm leading-8 font-semibold text-ink-muted tabular-nums">
                    {verse.verseNumber}
                  </span>
                  <span>
                    <VerseText text={verse.text} />
                  </span>
                </p>
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
};

export default Passage;
