/** @jest-environment node */
import { generateExternalUnsubscribeToken, generateUnsubscribeToken } from '@/utils/email/tokens'
import { unsubscribeExternalContact, unsubscribeFromEmails } from './actions'

const mockEq = jest.fn()
const mockQuery = { update: () => mockQuery, select: () => mockQuery, eq: mockEq, single: async () => ({ data: null }), error: null }
jest.mock('@/utils/supabase/server', () => ({ createServiceClient: () => ({ from: () => mockQuery }) }))
jest.mock('@/utils/email/client', () => ({ resend: {} }))
beforeEach(() => mockEq.mockReturnValue(mockQuery))

it('unsubscribes the person named in the signed link', async () => {
  expect(await unsubscribeFromEmails(generateUnsubscribeToken('member-1', 'a@example.com'))).toEqual({ success: true })
  expect(mockEq).toHaveBeenCalledWith('user_id', 'member-1')
  expect(await unsubscribeExternalContact(generateExternalUnsubscribeToken('b@example.com'))).toEqual({ success: true })
  expect(mockEq).toHaveBeenCalledWith('email', 'b@example.com')
})

it('refuses an ID, an address or the wrong kind of link', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {})
  expect(await unsubscribeFromEmails('member-1')).toHaveProperty('error')
  expect(await unsubscribeFromEmails(generateExternalUnsubscribeToken('b@example.com'))).toHaveProperty('error')
  expect(await unsubscribeExternalContact('b@example.com')).toHaveProperty('error')
  expect(mockEq).not.toHaveBeenCalled()
})
