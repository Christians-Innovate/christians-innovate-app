import ConversationPage from './page'
import { MessageThread } from '@/components/messages/MessageThread'
import { createClient } from '@/utils/supabase/server'

jest.mock('@/utils/supabase/server', () => ({ createClient: jest.fn() }))
jest.mock('next/navigation', () => ({ notFound: jest.fn(), redirect: jest.fn() }))
jest.mock('@/app/messages/actions', () => ({ markConversationRead: jest.fn() }))
jest.mock('@/components/messages/MessageThread', () => ({ MessageThread: jest.fn() }))

it('opens on the newest 50 messages, oldest first', async () => {
  const all = Array.from({ length: 60 }, (_, i) => ({ id: `m${i + 1}`, created_at: i }))
  const from = (table: string) => {
    let rows = [...all]
    const query = {
      select: () => query,
      eq: () => query,
      order: (_: string, { ascending }: { ascending: boolean }) => { if (!ascending) rows.reverse(); return query },
      limit: async (count: number) => ({ data: (rows = rows.slice(0, count)) }),
      single: async () => ({
        data: table === 'conversations'
          ? { id: 'c', participant_1: 'me', participant_2: 'other', status: 'accepted', requested_by: 'me' }
          : { user_id: 'other', full_name: 'Other', avatar_url: null },
      }),
    }
    return query
  }
  jest.mocked(createClient).mockResolvedValue({
    auth: { getUser: async () => ({ data: { user: { id: 'me' } } }) }, from,
  } as never)

  const page = await ConversationPage({ params: Promise.resolve({ conversationId: '00000000-0000-4000-8000-000000000001' }) })
  expect(page.type).toBe(MessageThread)
  const ids = page.props.initialMessages.map((m: { id: string }) => m.id)
  expect(ids).toHaveLength(50)
  expect([ids[0], ids[49]]).toEqual(['m11', 'm60'])
})
