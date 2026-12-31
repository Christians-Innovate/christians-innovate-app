import { render, screen } from '@testing-library/react';
import Passage from './Passage';

const verse = (bookName: string, chapterNumber: number, verseNumber: number) => ({
  bookName,
  chapterNumber,
  verseNumber,
  text: `${bookName} ${chapterNumber}:${verseNumber} text`,
});

describe('Passage', () => {
  it('sets only the words of Christ in red', () => {
    render(
      <Passage
        verses={[{ verseNumber: 6, text: [{ text: 'Jesus saith unto him, ' }, { text: 'I am the way', christ: true }] }]}
      />
    );
    expect(screen.getByText('I am the way')).toHaveClass('text-christ');
    expect(screen.getByText('Jesus saith unto him,')).not.toHaveClass('text-christ');
    expect(screen.getByText('6')).not.toHaveClass('text-christ');
  });

  it('omits the heading for a single chapter', () => {
    render(<Passage verses={[verse('John', 15, 1), verse('John', 15, 2)]} />);
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it.each(['verses', 'paragraph'] as const)('heads each chapter in %s layout', (layout) => {
    render(<Passage layout={layout} verses={[verse('John', 15, 1), verse('John', 16, 1), verse('Psalm', 16, 1)]} />);
    expect(screen.getAllByRole('heading').map((h) => h.textContent)).toEqual(['John 15', 'John 16', 'Psalm 16']);
    expect(screen.getByText(/Psalm 16:1 text/)).toBeInTheDocument();
  });
});
