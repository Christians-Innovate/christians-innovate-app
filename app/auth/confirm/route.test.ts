/** @jest-environment node */
import { NextRequest } from 'next/server'
import { GET } from './route'

const mockAuth = { exchangeCodeForSession: jest.fn(), verifyOtp: jest.fn(), getUser: jest.fn() }
jest.mock('@/utils/supabase/server', () => ({ createClient: async () => ({ auth: mockAuth }) }))

const follow = async (query: string) => {
  const response = await GET(new NextRequest(`http://localhost/auth/confirm?${query}`))
  return new URL(response.headers.get('location')!)
}

it.each(['type=recovery&code=c', 'type=recovery&token_hash=t'])('sends a working reset link (%s) to the change password screen', async (query) => {
  mockAuth.exchangeCodeForSession.mockResolvedValue({ error: null })
  mockAuth.verifyOtp.mockResolvedValue({ error: null })
  expect((await follow(query)).pathname).toBe('/reset-password')
})

it.each(['type=recovery&code=c', 'type=recovery&token_hash=t', 'type=recovery'])('explains a failed reset link (%s) instead of showing the login page', async (query) => {
  mockAuth.exchangeCodeForSession.mockResolvedValue({ error: new Error('no verifier') })
  mockAuth.verifyOtp.mockResolvedValue({ error: new Error('expired') })
  const { pathname, search } = await follow(query)
  expect(pathname + search).toBe('/reset-password?link=expired')
})

it('tells a new member who confirmed in another browser to log in', async () => {
  mockAuth.exchangeCodeForSession.mockResolvedValue({ error: new Error('no verifier') })
  const { pathname, searchParams } = await follow('type=signup&code=c')
  expect(pathname).toBe('/login')
  expect(searchParams.get('message')).toContain('confirmed')
})
