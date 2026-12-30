import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { ResetPasswordForm } from './reset-password-form'
import { resetPassword } from './actions'

const mockSetSession = jest.fn()
jest.mock('./actions', () => ({ resetPassword: jest.fn() }))
jest.mock('@/utils/supabase/client', () => ({ createClient: () => ({ auth: { setSession: mockSetSession } }) }))

const open = (address: string, signedInEmail: string | null = null) => {
  window.history.replaceState(null, '', address)
  render(<ResetPasswordForm signedInEmail={signedInEmail} />)
}

it('opens the change password screen in a browser that never asked for the link', async () => {
  mockSetSession.mockResolvedValue({ data: { user: { email: 'reader@example.com' } }, error: null })
  open('/reset-password#access_token=a&refresh_token=r&expires_in=3600&token_type=bearer&type=recovery')

  expect(await screen.findByLabelText('New password')).toBeInTheDocument()
  expect(screen.getByText('reader@example.com')).toBeInTheDocument()
  expect(mockSetSession).toHaveBeenCalledWith({ access_token: 'a', refresh_token: 'r' })
  expect(window.location.hash).toBe('')
})

it.each([
  ['the link has expired', '/reset-password#error=access_denied&error_code=otp_expired', 'someone@example.com'],
  ['the address is opened without a link', '/reset-password', null],
  ['the link is not for a password reset', '/reset-password#access_token=a&refresh_token=r&type=signup', null],
])('offers a new link when %s', async (_name, address, signedInEmail) => {
  open(address, signedInEmail)
  expect(await screen.findByRole('link', { name: 'Send a new link' })).toHaveAttribute('href', '/forgot-password')
  expect(screen.queryByLabelText('New password')).not.toBeInTheDocument()
  expect(mockSetSession).not.toHaveBeenCalled()
})

it('only saves a strong password typed the same way twice, and shows why saving failed', async () => {
  jest.mocked(resetPassword).mockResolvedValue({ error: 'New password should be different from the old password.' })
  open('/reset-password', 'reader@example.com')
  const save = await screen.findByRole('button', { name: 'Save new password' })

  fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'Strong-pass1!' } })
  fireEvent.change(screen.getByLabelText('Repeat new password'), { target: { value: 'Strong-pass2!' } })
  expect(save).toBeDisabled()
  fireEvent.change(screen.getByLabelText('Repeat new password'), { target: { value: 'Strong-pass1!' } })
  fireEvent.click(save)

  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('should be different'))
  expect(save).toBeEnabled()
})
