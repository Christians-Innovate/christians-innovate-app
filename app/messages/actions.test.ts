import { acceptAndOpenConversation, sendMessageRequest } from './actions'
import { createClient } from '@/utils/supabase/server'

jest.mock('@/utils/supabase/server', () => ({ createClient: jest.fn() }))
jest.mock('next/cache', () => ({ revalidatePath: jest.fn() }))
// Like Next, redirect stops the action by throwing
jest.mock('next/navigation', () => ({
  redirect: jest.fn((path: string) => { throw new Error(`redirect:${path}`) }),
}))

const single = jest.fn()
const rpc = jest.fn()
const query: Record<string, jest.Mock> = { single }
for (const name of ['select', 'insert', 'eq']) query[name] = jest.fn(() => query)

beforeEach(() => {
  jest.clearAllMocks()
  jest.spyOn(console, 'error').mockImplementation(() => {})
  jest.mocked(createClient).mockResolvedValue({
    auth: { getUser: async () => ({ data: { user: { id: 'me' } } }) },
    from: () => query,
    rpc,
  } as never)
})
afterEach(() => jest.restoreAllMocks())

it('opens the existing conversation when a second request loses the race', async () => {
  single
    .mockResolvedValueOnce({ data: null, error: { code: 'PGRST116' } })
    .mockResolvedValueOnce({ data: null, error: { code: '23505', message: 'duplicate key' } })
    .mockResolvedValueOnce({ data: { id: 'conv-1', status: 'pending' }, error: null })
  await expect(sendMessageRequest('other')).rejects.toThrow('redirect:/messages/conv-1')
  expect(rpc).not.toHaveBeenCalled()
})

it('does not create a conversation with yourself', async () => {
  await expect(sendMessageRequest('me')).rejects.toThrow('redirect:/messages')
  expect(query.insert).not.toHaveBeenCalled()
})

it.each([null, { message: 'no longer pending' }])('accepts, then opens the conversation (error: %p)', async (error) => {
  rpc.mockResolvedValue({ error })
  await expect(acceptAndOpenConversation('conv-1')).rejects.toThrow('redirect:/messages/conv-1')
  expect(rpc).toHaveBeenCalledWith('accept_message_request', { p_conversation_id: 'conv-1' })
})
