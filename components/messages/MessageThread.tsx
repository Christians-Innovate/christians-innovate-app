'use client'

import { useState, useEffect, useRef, useTransition, useCallback, Fragment } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Send } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { sendMessage, loadEarlierMessages } from '@/app/messages/actions'
import Avatar from '../Avatar/Avatar'
import Button from '../Button/Button'
import { fieldClasses } from '../FieldLayout/FieldLayout'
import LocalTime from '../LocalTime/LocalTime'
import Message from '../Message/Message'
import { MessageRequestBanner } from './MessageRequestBanner'

interface ChatMessage {
  id: string
  sender_id: string
  content: string
  is_read: boolean
  created_at: string
}

interface OtherUser {
  user_id: string
  full_name: string | null
  avatar_url: string | null
}

interface MessageThreadProps {
  conversationId: string
  currentUserId: string
  otherUser: OtherUser
  initialMessages: ChatMessage[]
  hasMore: boolean
  conversationStatus: 'pending' | 'accepted'
  requestedBy: string | null
}

function formatMessageTime(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()

  if (isToday) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' }) +
    ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

// Auto-link URLs in message content
const URL_REGEX = /https?:\/\/[^\s<>"{}|\\^`[\]]+/g

function sanitizeHttpUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString()
    }
    return null
  } catch {
    return null
  }
}

function linkifyContent(text: string): React.ReactNode {
  const parts: React.ReactNode[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null

  const regex = new RegExp(URL_REGEX.source, 'g')
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index))
    }
    const url = match[0]
    const safeUrl = sanitizeHttpUrl(url)
    if (safeUrl) {
      parts.push(
        <a
          key={match.index}
          href={safeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline break-all hover:opacity-80"
        >
          {url}
        </a>
      )
    } else {
      parts.push(url)
    }
    lastIndex = regex.lastIndex
  }
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex))
  }
  return parts.length > 0 ? parts : text
}

export function MessageThread({
  conversationId,
  currentUserId,
  otherUser,
  initialMessages,
  hasMore: initialHasMore,
  conversationStatus,
  requestedBy,
}: MessageThreadProps) {
  const router = useRouter()
  const [status, setStatus] = useState(conversationStatus)
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const messagesContainerRef = useRef<HTMLDivElement>(null)
  const previousMessagesRef = useRef<ChatMessage[] | null>(null)
  const isNearBottomRef = useRef(true)
  const [hasMore, setHasMore] = useState(initialHasMore)
  const [loadingMore, setLoadingMore] = useState(false)

  // Scroll to bottom on new messages
  useEffect(() => {
    const container = messagesContainerRef.current
    const previousMessages = previousMessagesRef.current
    previousMessagesRef.current = messages
    if (!container) return

    const isInitialLoad = previousMessages === null
    const isAppend = previousMessages !== null &&
      messages.length > previousMessages.length &&
      (previousMessages.length === 0 || messages[0]?.id === previousMessages[0]?.id)

    if (isInitialLoad || (isAppend && isNearBottomRef.current)) {
      container.scrollTop = container.scrollHeight
      isNearBottomRef.current = true
    }
  }, [messages])

  // Real-time subscription for incoming messages and read receipts
  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel(`messages-live-${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const incoming = payload.new as ChatMessage
          setMessages(prev => {
            // Avoid duplicates from optimistic updates
            if (prev.some(m => m.id === incoming.id)) return prev
            // If this is our own message arriving via realtime, replace the optimistic entry
            if (incoming.sender_id === currentUserId) {
              const hasOptimistic = prev.some(m => m.id.startsWith('optimistic-'))
              if (hasOptimistic) {
                // Replace the first optimistic message with the real one
                let replaced = false
                return prev.map(m => {
                  if (!replaced && m.id.startsWith('optimistic-')) {
                    replaced = true
                    return incoming
                  }
                  return m
                })
              }
            }
            return [...prev, incoming]
          })
          // Refresh to update read status server-side
          if (incoming.sender_id !== currentUserId) {
            router.refresh()
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const updated = payload.new as ChatMessage
          setMessages(prev =>
            prev.map(m => m.id === updated.id ? { ...m, is_read: updated.is_read } : m)
          )
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'conversations',
          filter: `id=eq.${conversationId}`,
        },
        (payload) => {
          const newStatus = (payload.new as { status: string }).status
          if (newStatus === 'accepted') {
            setStatus('accepted')
            router.refresh()
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'conversations',
          filter: `id=eq.${conversationId}`,
        },
        () => {
          router.replace('/messages')
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [conversationId, currentUserId, router])

  const handleSend = () => {
    const content = draft.trim()
    if (!content || isPending) return
    setError(null)

    // Optimistic update
    const optimisticMsg: ChatMessage = {
      id: `optimistic-${Date.now()}`,
      sender_id: currentUserId,
      content,
      is_read: false,
      created_at: new Date().toISOString(),
    }
    setMessages(prev => [...prev, optimisticMsg])
    setDraft('')

    startTransition(async () => {
      const result = await sendMessage(conversationId, content)
      if (result?.error) {
        setError(result.error)
        // Roll back optimistic message on error
        setMessages(prev => prev.filter(m => m.id !== optimisticMsg.id))
        setDraft(content)
      } else if (result.message) {
        const savedMessage = result.message
        setMessages(prev => {
          if (prev.some(m => m.id === savedMessage.id)) {
            return prev.filter(m => m.id !== optimisticMsg.id)
          }
          return prev.map(m => m.id === optimisticMsg.id ? savedMessage : m)
        })
      }
    })
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Phone keyboards have no Shift+Enter, so there Return starts a new line and the button sends.
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches
    if (e.key === 'Enter' && !e.shiftKey && !isTouch && !e.nativeEvent.isComposing) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleLoadEarlier = useCallback(async () => {
    if (loadingMore || !hasMore || messages.length === 0) return
    setLoadingMore(true)

    const container = messagesContainerRef.current
    const scrollHeightBefore = container?.scrollHeight ?? 0

    try {
      const oldest = messages[0]
      const result = await loadEarlierMessages(conversationId, oldest.created_at)

      if (result.messages.length > 0) {
        setMessages(prev => [...result.messages, ...prev])
      }
      setHasMore(result.hasMore)

      // Preserve scroll position after prepending
      requestAnimationFrame(() => {
        if (container) {
          const scrollHeightAfter = container.scrollHeight
          container.scrollTop = scrollHeightAfter - scrollHeightBefore
        }
      })
    } catch (loadError) {
      console.error('Failed to load earlier messages:', loadError)
      setError('Failed to load earlier messages')
    } finally {
      setLoadingMore(false)
    }
  }, [loadingMore, hasMore, messages, conversationId])

  const name = otherUser.full_name || 'Unknown member'
  const lastOwnMessage = [...messages].reverse().find(m => m.sender_id === currentUserId && !m.id.startsWith('optimistic-'))

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center gap-3 border-b border-rule px-3 py-2 md:px-5">
        <Link
          href="/messages"
          aria-label="Back to messages"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control text-ink-muted hover:bg-page hover:text-ink focus-visible:outline-2 focus-visible:outline-accent md:hidden"
        >
          <ArrowLeft aria-hidden="true" className="h-5 w-5" />
        </Link>
        <Avatar name={name} src={otherUser.avatar_url} />
        <h2 className="min-w-0 truncate text-lg font-bold">{name}</h2>
      </div>

      <div
        ref={messagesContainerRef}
        onScroll={(event) => {
          const container = event.currentTarget
          isNearBottomRef.current = container.scrollHeight - container.scrollTop - container.clientHeight < 100
        }}
        role="log"
        tabIndex={0}
        aria-label={`Conversation with ${name}`}
        className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain bg-page px-3 py-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent md:px-5"
      >
        {status === 'pending' ? (
          <MessageRequestBanner
            conversationId={conversationId}
            isRequester={requestedBy === currentUserId}
            otherUserName={otherUser.full_name ?? 'this member'}
            onAccepted={() => {
              setStatus('accepted')
              router.refresh()
            }}
          />
        ) : (
          <>
            {hasMore && (
              <div className="flex justify-center pb-2">
                <Button variant="secondary" size="sm" onClick={handleLoadEarlier} pendingLabel={loadingMore && 'Loading…'}>
                  Load earlier messages
                </Button>
              </div>
            )}

            {messages.length === 0 && <p className="py-10 text-center text-ink-muted">No messages yet. Say hello.</p>}

            {messages.map((msg) => {
              const isOwn = msg.sender_id === currentUserId
              return (
                <Fragment key={msg.id}>
                  <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[85%] rounded-control px-3.5 py-2 md:max-w-[70%] ${isOwn ? 'bg-accent text-white' : 'bg-surface'}`}
                    >
                      <span className="sr-only">{isOwn ? 'You' : name}: </span>
                      <p className="wrap-anywhere whitespace-pre-wrap">{linkifyContent(msg.content)}</p>
                      <LocalTime
                        date={msg.created_at}
                        format={formatMessageTime}
                        className={`mt-0.5 block text-right text-xs ${isOwn ? 'text-white' : 'text-ink-muted'}`}
                      />
                    </div>
                  </div>
                  {lastOwnMessage?.id === msg.id && (
                    <p className="pr-1 text-right text-xs text-ink-muted">{msg.is_read ? 'Seen' : 'Sent'}</p>
                  )}
                </Fragment>
              )
            })}
          </>
        )}
      </div>

      {error && <Message className="m-3 shrink-0">{error}</Message>}

      {status === 'accepted' && (
        <div className="shrink-0 border-t border-rule p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-5">
          <div className="flex items-end gap-2">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Write a message"
              aria-label={`Message to ${name}`}
              rows={1}
              maxLength={4000}
              className={`${fieldClasses} field-sizing-content max-h-32 resize-none`}
            />
            <Button
              onClick={handleSend}
              disabled={!draft.trim() || isPending}
              aria-label="Send message"
              className="h-11 w-11 shrink-0 px-0!"
            >
              <Send aria-hidden="true" className="h-5 w-5" />
            </Button>
          </div>
          <p className="mt-1.5 hidden text-xs text-ink-muted pointer-fine:block">
            Enter sends. Shift+Enter starts a new line.
          </p>
        </div>
      )}
    </div>
  )
}
