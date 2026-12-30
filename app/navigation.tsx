import { headers } from 'next/headers'
import { createClient } from '@/utils/supabase/server'
import AppHeader from '@/components/AppHeader/AppHeader'
import { SignOutButton } from '@/components/auth/SignOutButton'
import { MessageCountRefresh } from './message-count-refresh'
import { UserProfileDropdown } from './user-profile-dropdown'
import { NotificationBell } from './notification-bell'

// Routes where the nav should never render, even for authenticated users
const NAV_HIDDEN_ROUTES = ['/reset-password', '/onboarding']

export async function NavigationBar() {
  const headersList = await headers()
  const pathname = headersList.get('x-pathname') || ''

  if (NAV_HIDDEN_ROUTES.some(route => pathname.startsWith(route))) {
    return null
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  // Check if user is admin from database
  const { data: userRole } = await supabase
    .from('user_roles')
    .select('is_admin')
    .eq('user_id', user.id)
    .single()

  const isAdmin = userRole?.is_admin === true

  // Fetch user profile for avatar and name
  const { data: userProfile } = await supabase
    .from('user_profiles')
    .select('full_name, avatar_url')
    .eq('user_id', user.id)
    .single()

  // Fetch notifications
  const { data: notifications } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(20)

  const { count: unreadCount } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .eq('is_read', false)

  // Fetch unread message count in a single query via embedded join
  const { count: rawUnreadMessagesCount } = await supabase
    .from('messages')
    .select('id, conversations!inner(participant_1, participant_2)', { count: 'exact', head: true })
    .eq('is_read', false)
    .neq('sender_id', user.id)
    .or(`participant_1.eq.${user.id},participant_2.eq.${user.id}`, { referencedTable: 'conversations' })
  const unreadMessagesCount = rawUnreadMessagesCount ?? 0

  return (
    <>
      <MessageCountRefresh userId={user.id} />
      <AppHeader
        isAdmin={isAdmin}
        unreadMessages={unreadMessagesCount}
        signOut={<SignOutButton />}
        notifications={
          <NotificationBell
            notifications={notifications || []}
            unreadCount={unreadCount || 0}
            userId={user.id}
          />
        }
        account={
          <UserProfileDropdown
            fullName={userProfile?.full_name || null}
            avatarUrl={userProfile?.avatar_url || null}
            isAdmin={isAdmin}
          />
        }
      />
    </>
  )
}
