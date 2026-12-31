import type { ComponentProps, ReactNode } from 'react'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import MessagesPage from '@/app/messages/page'
import { UserProfileDropdown } from '@/app/user-profile-dropdown'
import AppHeader from '@/components/AppHeader/AppHeader'
import { SignOutButton } from '@/components/auth/SignOutButton'
import { ConversationList } from '@/components/messages/ConversationList'
import { MessageThread } from '@/components/messages/MessageThread'
import { MessagingLayout } from '@/components/messages/MessagingLayout'

const meta: Meta = {
  title: 'Screens/Messages',
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <>
        <AppHeader account={<UserProfileDropdown fullName="Sample Member" avatarUrl={null} />} signOut={<SignOutButton />} unreadMessages={2} />
        <Story />
      </>
    ),
  ],
}
export default meta

const at = (pathname: string) => ({ parameters: { nextjs: { navigation: { pathname } } } })
const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()

const builder = { user_id: '2', full_name: 'Sample Builder', avatar_url: null }
const reader = { user_id: '3', full_name: 'Sample Reader', avatar_url: null }

const conversations: ComponentProps<typeof ConversationList>['conversations'] = [
  {
    id: '1',
    last_message_at: minutesAgo(4),
    otherUser: builder,
    latestMessage: { content: 'Tuesday at seven works for me.', created_at: minutesAgo(4), sender_id: '2' },
    unreadCount: 2,
    status: 'accepted',
    requestedBy: '1',
  },
  {
    id: '2',
    last_message_at: minutesAgo(300),
    otherUser: reader,
    latestMessage: null,
    unreadCount: 0,
    status: 'pending',
    requestedBy: '3',
  },
]

const Layout = ({ list = conversations, children }: { list?: typeof conversations; children: ReactNode }) => (
  <MessagingLayout sidebar={<ConversationList conversations={list} currentUserId="1" />}>{children}</MessagingLayout>
)

const thread = { conversationId: '1', currentUserId: '1', otherUser: builder, hasMore: true, requestedBy: '1' }
const message = (id: string, sender_id: string, content: string, minutes: number) => ({
  id,
  sender_id,
  content,
  is_read: true,
  created_at: minutesAgo(minutes),
})

/** Phones show the list first, then one conversation at a time. */
export const Inbox: StoryObj = {
  ...at('/messages'),
  render: () => (
    <Layout>
      <MessagesPage />
    </Layout>
  ),
}
export const NoConversations: StoryObj = {
  ...at('/messages'),
  render: () => (
    <Layout list={[]}>
      <MessagesPage />
    </Layout>
  ),
}
export const Conversation: StoryObj = {
  ...at('/messages/1'),
  render: () => (
    <Layout>
      <MessageThread
        {...thread}
        conversationStatus="accepted"
        initialMessages={[
          message('1', '1', 'Would you pray with me about the hire on Friday?', 60),
          message('2', '2', 'Of course. Shall we call before the group meets?', 30),
          message('3', '1', 'Yes please. Here is what I wrote down: https://example.com/a-long-address-that-has-to-wrap-on-a-small-phone', 20),
          message('4', '2', 'Tuesday at seven works for me.', 4),
        ]}
      />
    </Layout>
  ),
}
export const ConnectionRequest: StoryObj = {
  ...at('/messages/2'),
  render: () => (
    <Layout>
      <MessageThread
        {...thread}
        conversationId="2"
        otherUser={reader}
        hasMore={false}
        requestedBy="3"
        conversationStatus="pending"
        initialMessages={[]}
      />
    </Layout>
  ),
}
