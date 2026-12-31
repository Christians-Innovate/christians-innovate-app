import { fireEvent, render, screen } from '@testing-library/react';
import { composeEmail } from '@/utils/email/compose';
import { EmailEditor } from './email-editor';

const madeOfBlocks = composeEmail([{ type: 'badge', text: 'News', color: 'blue' }]);

describe('EmailEditor', () => {
  it.each([
    ['written by hand', '<p>Hello {{user.name}}</p>'],
    ['made of blocks', madeOfBlocks],
  ])('does not change an email %s just by opening it', (_, html) => {
    const onChange = jest.fn();
    render(<EmailEditor content={html} onChange={onChange} />);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('opens hand-written HTML as HTML, and going to blocks alone keeps it', () => {
    const onChange = jest.fn();
    render(<EmailEditor content="<p>Hello</p>" onChange={onChange} />);
    expect(screen.getByLabelText('Email HTML')).toHaveValue('<p>Hello</p>');

    fireEvent.click(screen.getByText('Blocks'));
    expect(screen.getByRole('alert')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Go to blocks' }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('warns before blocks replace HTML that was changed by hand', () => {
    render(<EmailEditor content={madeOfBlocks} onChange={jest.fn()} />);
    fireEvent.click(screen.getByText('HTML'));
    fireEvent.change(screen.getByLabelText('Email HTML'), { target: { value: `${madeOfBlocks} ` } });
    fireEvent.click(screen.getByText('Blocks'));
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('saves a change made to a block', () => {
    const onChange = jest.fn();
    render(<EmailEditor content={madeOfBlocks} onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { expanded: false }));
    fireEvent.change(screen.getByLabelText('Text'), { target: { value: 'This week' } });
    expect(onChange).toHaveBeenCalledWith(expect.stringContaining('This week'));
  });
});
