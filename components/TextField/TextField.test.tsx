import { render, screen } from '@testing-library/react';
import TextField from './TextField';

describe('TextField', () => {
  it('links the label and hint to the input', () => {
    render(<TextField label="Email" name="email" hint="Used to sign in" />);
    expect(screen.getByLabelText('Email')).toHaveAccessibleDescription('Used to sign in');
  });

  it('replaces the hint with the error and marks the field invalid', () => {
    render(<TextField label="Email" name="email" hint="Used to sign in" error="Enter an email" />);
    expect(screen.getByLabelText('Email')).toBeInvalid();
    expect(screen.getByRole('alert')).toHaveTextContent('Enter an email');
    expect(screen.queryByText('Used to sign in')).not.toBeInTheDocument();
  });

  it('renders a textarea when multiline', () => {
    render(<TextField label="Comment" name="comment" multiline />);
    expect(screen.getByLabelText('Comment').tagName).toBe('TEXTAREA');
  });
});
