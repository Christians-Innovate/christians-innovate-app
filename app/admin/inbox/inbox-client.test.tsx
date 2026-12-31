import { fireEvent, render, screen } from '@testing-library/react';
import InboxClient from './inbox-client';

jest.mock('next/navigation', () => ({ unstable_rethrow: jest.fn() }));
jest.mock('./actions', () => ({ markAsRead: jest.fn(async () => ({})), sendFromInbox: jest.fn(async () => ({})) }));

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
});

it('fills in who a reply goes to and what it is about', () => {
  const message = {
    id: 'm1', from_email: 'ruth@example.com', from_name: 'Ruth', to_email: 'support@example.com', subject: 'Hello',
    body_text: 'Hi', body_html: null, is_read: true, received_at: '2026-12-01T10:00:00Z',
  };
  const sender = { id: 's', email_address: 'support@example.com', display_name: 'Support', purpose: 'support', is_active: true };
  render(<InboxClient messages={[message] as never} senderAddresses={[sender] as never} userName="Admin" />);
  fireEvent.click(screen.getByRole('button', { name: /Hello/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Reply' }));

  expect(screen.getByLabelText('To')).toHaveValue('ruth@example.com');
  expect(screen.getByLabelText('Subject')).toHaveValue('Re: Hello');
});
