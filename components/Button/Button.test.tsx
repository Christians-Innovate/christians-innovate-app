import { fireEvent, render, screen } from '@testing-library/react';
import Button from './Button';

describe('Button', () => {
  it('does not submit forms unless asked to', () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'button');
  });

  it('shows the pending label and blocks clicks while pending', () => {
    const onClick = jest.fn();
    render(<Button pendingLabel="Saving..." onClick={onClick}>Save</Button>);
    const button = screen.getByRole('button', { name: 'Saving...' });
    fireEvent.click(button);
    expect(button).toBeDisabled();
    expect(onClick).not.toHaveBeenCalled();
  });
});
