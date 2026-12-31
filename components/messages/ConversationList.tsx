'use client'

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import Avatar from '../Avatar/Avatar'
import { buttonClasses } from '../Button/Button'
import LocalTime from '../LocalTime/LocalTime'
import TextField from '../TextField/TextField'

interface ConversationItem {
  id: string
  last_message_at: string
  otherUser: {
    user_id: string
    full_name: string | null
    avatar_url: string | null
  }
  latestMessage: {
    content: string
    created_at: string
    sender_id: string | null
  } | null
  unreadCount: number
  status: 'pending' | 'accepted'
  requestedBy: string | null
}

interface ConversationListProps {
  conversations: ConversationItem[]
  currentUserId: string
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Now'
  if (mins < 60) return `${mins}m`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d`
  return new Date(dateStr).toLocaleDateString([], { month: 'short', day: 'numeric' })
}

export function ConversationList({ conversations, currentUserId }: ConversationListProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [search, setSearch] = useState('')

  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel('conversations-list-live')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        () => { router.refresh() }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'conversations' },
        () => { router.refresh() }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'conversations' },
        () => { router.refresh() }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [router])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return q ? conversations.filter(c => (c.otherUser.full_name || '').toLowerCase().includes(q)) : conversations
  }, [conversations, search])

  if (conversations.length === 0) {
    return (
      <div className="px-5 py-10 text-center">
        <p className="text-lg font-bold">No conversations yet</p>
        <p className="mt-1 mb-4 text-ink-muted">Find someone in the directory and ask to connect.</p>
        <Link href="/directory" className={buttonClasses()}>Open the directory</Link>
      </div>
    )
  }

  return (
    <>
      {conversations.length > 1 && (
        <div className="px-3 pt-3">
          <TextField
            label="Search conversations"
            labelHidden
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations"
          />
        </div>
      )}

      {filtered.length === 0 ? (
        <p role="status" className="px-5 py-8 text-center break-words text-ink-muted">No conversations with “{search}”.</p>
      ) : (
        <ul className="p-2">
          {filtered.map((conv) => {
            const name = conv.otherUser.full_name || 'Unknown member'
            const hasUnread = conv.unreadCount > 0
            const isActive = pathname === `/messages/${conv.id}`

            let preview = 'No messages yet'
            if (conv.status === 'pending') {
              preview = conv.requestedBy === currentUserId ? 'Request sent' : 'Wants to connect'
            } else if (conv.latestMessage) {
              preview = `${conv.latestMessage.sender_id === currentUserId ? 'You: ' : ''}${conv.latestMessage.content}`
            }

            return (
              <li key={conv.id}>
                <Link
                  href={`/messages/${conv.id}`}
                  aria-current={isActive ? 'page' : undefined}
                  className="flex items-center gap-3 rounded-control p-3 hover:bg-page focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent aria-[current=page]:bg-accent-wash"
                >
                  <Avatar name={name} src={conv.otherUser.avatar_url} size={48} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className={`truncate ${hasUnread ? 'font-bold' : 'font-semibold'}`}>{name}</span>
                      {conv.latestMessage && (
                        <LocalTime date={conv.latestMessage.created_at} format={timeAgo} className="shrink-0 text-xs text-ink-muted" />
                      )}
                    </span>
                    <span className="flex items-center justify-between gap-2">
                      <span
                        className={`truncate text-sm ${
                          hasUnread || conv.status === 'pending' ? 'font-semibold text-ink' : 'text-ink-muted'
                        }`}
                      >
                        {preview}
                      </span>
                      {hasUnread && (
                        <span className="min-w-6 shrink-0 rounded-full bg-accent px-1.5 py-0.5 text-center text-xs font-bold text-white">
                          {conv.unreadCount > 9 ? '9+' : conv.unreadCount}
                          <span className="sr-only"> unread</span>
                        </span>
                      )}
                    </span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
