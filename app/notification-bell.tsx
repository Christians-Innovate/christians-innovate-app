'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Bell, X } from 'lucide-react'
import { markNotificationRead, dismissNotification, clearAllNotifications } from '@/app/accountability/actions'
import { createClient } from '@/utils/supabase/client'
import { useDismiss } from '@/utils/use-dismiss'

interface Notification {
  id: string
  type: string
  title: string
  message: string | null
  link: string | null
  is_read: boolean
  created_at: string
}

interface NotificationBellProps {
  notifications: Notification[]
  unreadCount: number
  userId: string
}

export function NotificationBell({ notifications, unreadCount, userId }: NotificationBellProps) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [readIds, setReadIds] = useState<Set<string>>(new Set())
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set())
  const [liveNotifications, setLiveNotifications] = useState<Notification[]>(notifications)
  const [liveUnreadCount, setLiveUnreadCount] = useState(unreadCount)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const visibleNotifications = liveNotifications
    .filter(n => !dismissedIds.has(n.id))
    .map(n => readIds.has(n.id) ? { ...n, is_read: true } : n)

  // Use the live unread count for the badge, adjusted for local reads/dismisses.
  const locallyReadCount = [...readIds].filter(id => liveNotifications.some(n => n.id === id && !n.is_read)).length
  const dismissedUnreadCount = liveNotifications.filter(
    n => dismissedIds.has(n.id) && !n.is_read && !readIds.has(n.id)
  ).length
  const displayUnreadCount = Math.max(0, liveUnreadCount - locallyReadCount - dismissedUnreadCount)

  // Keep local live state in sync when server-provided props change (e.g. after router.refresh())
  useEffect(() => {
    setLiveNotifications(notifications)
    setLiveUnreadCount(unreadCount)
  }, [notifications, unreadCount])

  // Realtime subscription — prepend new notifications as they arrive
  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel('notifications-live')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` },
        (payload) => {
          const incoming = payload.new as Notification
          setLiveNotifications(prev => [incoming, ...prev])
          setLiveUnreadCount(prev => prev + 1)
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [userId])

  useDismiss(isOpen, dropdownRef, () => setIsOpen(false))

  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.is_read && !readIds.has(notification.id)) {
      setReadIds(prev => new Set(prev).add(notification.id))
      await markNotificationRead(notification.id)
    }
    setIsOpen(false)
    if (notification.link) {
      router.push(notification.link)
      router.refresh()
    }
  }

  const handleDismiss = async (notificationId: string) => {
    setDismissedIds(prev => new Set(prev).add(notificationId))
    await dismissNotification(notificationId)
    router.refresh()
  }

  const handleClearAll = async () => {
    await clearAllNotifications()
    setLiveNotifications([])
    setLiveUnreadCount(0)
    setReadIds(new Set())
    setDismissedIds(new Set())
    router.refresh()
  }

  // Refresh the base timestamp each time the dropdown opens so labels are accurate
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (isOpen) setNow(Date.now())
  }, [isOpen])

  const timeAgo = (dateStr: string) => {
    const diff = now - new Date(dateStr).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 1) return 'Just now'
    if (mins < 60) return `${mins}m ago`
    const hours = Math.floor(mins / 60)
    if (hours < 24) return `${hours}h ago`
    const days = Math.floor(hours / 24)
    return `${days}d ago`
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative flex h-11 w-11 items-center justify-center text-ink-muted hover:text-ink hover:bg-accent-wash rounded-control transition"
        aria-label={displayUnreadCount > 0 ? `Notifications, ${displayUnreadCount} unread` : 'Notifications'}
        aria-expanded={isOpen}
      >
        <Bell className="h-5 w-5" />
        {displayUnreadCount > 0 && (
          <span className="absolute top-1 right-1 flex items-center justify-center w-[18px] h-[18px] text-[11px] font-bold text-white bg-accent rounded-full min-w-[18px] px-1">
            {displayUnreadCount > 9 ? '9+' : displayUnreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="fixed inset-x-2 top-16 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96 bg-surface border border-rule rounded-panel shadow-lg z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-rule flex items-center justify-between">
            <h2 className="text-lg font-bold">Notifications</h2>
            {visibleNotifications.length > 0 && (
              <button
                onClick={handleClearAll}
                className="-my-2 -mr-2 min-h-11 rounded-control px-3 text-sm font-semibold text-accent hover:bg-accent-wash"
              >
                Clear all
              </button>
            )}
          </div>

          <div className="max-h-[70dvh] overflow-y-auto sm:max-h-96">
            {visibleNotifications.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <p className="text-sm text-ink-muted">No notifications</p>
              </div>
            ) : (
              visibleNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`flex items-start border-b border-rule last:border-b-0 ${notification.is_read ? '' : 'bg-accent-wash/50'}`}
                >
                  <button
                    type="button"
                    onClick={() => handleNotificationClick(notification)}
                    className="min-w-0 flex-1 py-3 pl-4 text-left hover:bg-accent-wash focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
                  >
                    <span className="block font-semibold">{notification.title}</span>
                    {notification.message && (
                      <span className="mt-0.5 line-clamp-2 text-ink-muted">{notification.message}</span>
                    )}
                    <span className="mt-1 block text-sm text-ink-muted">
                      {notification.is_read ? '' : 'New, '}{timeAgo(notification.created_at)}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDismiss(notification.id)}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control text-ink-muted hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
                    aria-label={`Dismiss ${notification.title}`}
                  >
                    <X aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
