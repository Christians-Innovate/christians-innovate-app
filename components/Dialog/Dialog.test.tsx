import { fireEvent, render, screen } from '@testing-library/react';
import Dialog from './Dialog';

it('is named by its title and closes from its button and from Escape', () => {
  const onClose = jest.fn();
  render(<Dialog title="Members" onClose={onClose}>Two people</Dialog>);
  const dialog = screen.getByRole('dialog', { name: 'Members' });
  fireEvent.click(screen.getByRole('button', { name: 'Close' }));
  fireEvent(dialog, new Event('cancel', { cancelable: true }));
  expect(onClose).toHaveBeenCalledTimes(2);
});

it('closes when you tap outside, unless there is a form to lose', () => {
  const onClose = jest.fn();
  const { rerender } = render(<Dialog title="Edit" onClose={onClose}><form><input aria-label="Name" /></form></Dialog>);
  fireEvent.click(screen.getByRole('dialog'));
  expect(onClose).not.toHaveBeenCalled();
  rerender(<Dialog title="Edit" onClose={onClose}>Nothing to lose</Dialog>);
  fireEvent.click(screen.getByText('Nothing to lose'));
  expect(onClose).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('dialog'));
  expect(onClose).toHaveBeenCalledTimes(1);
});

it('stays open when a file picker inside it is cancelled', () => {
  const onClose = jest.fn();
  render(<Dialog title="Upload" onClose={onClose}><input type="file" aria-label="File" /></Dialog>);
  fireEvent(screen.getByLabelText('File'), new Event('cancel', { bubbles: true }));
  expect(onClose).not.toHaveBeenCalled();
});
