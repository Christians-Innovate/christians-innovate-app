/** @jest-environment node */
import { requestPasswordReset } from './actions'

const mockReset = jest.fn()
const mockCreateClient = jest.fn((..._args: unknown[]) => ({ auth: { resetPasswordForEmail: mockReset } }))
jest.mock('@supabase/supabase-js', () => ({ createClient: (...args: unknown[]) => mockCreateClient(...args) }))
jest.mock('next/headers', () => ({ cookies: jest.fn() }))

it('asks for a link that works in any browser and lands on the change password screen', async () => {
  mockReset.mockResolvedValue({ error: null })
  const form = new FormData()
  form.set('email', ' reader@example.com ')
  await requestPasswordReset(form)

  expect(mockCreateClient.mock.calls[0][2]).toMatchObject({ auth: { flowType: 'implicit' } })
  expect(mockReset).toHaveBeenCalledWith('reader@example.com', { redirectTo: expect.stringMatching(/^https?:\/\/[^/]+\/reset-password$/) })
})
