import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { NotificationBell } from '@/app/notification-bell';
import { UserProfileDropdown } from '@/app/user-profile-dropdown';
import { SignOutButton } from '@/components/auth/SignOutButton';
import AppHeader from './AppHeader';

const meta = {
  title: 'Components/AppHeader',
  component: AppHeader,
  parameters: { layout: 'fullscreen', nextjs: { navigation: { pathname: '/dashboard' } } },
  args: {
    isAdmin: true,
    unreadMessages: 2,
    signOut: <SignOutButton />,
    account: <UserProfileDropdown fullName="Sample Member" avatarUrl={null} isAdmin />,
    notifications: (
      <NotificationBell
        userId="1"
        unreadCount={1}
        notifications={[
          {
            id: '1',
            type: 'join_request',
            title: 'Sample Builder asked to join your group',
            message: 'They would like to join Tuesday Founders.',
            link: '/accountability',
            is_read: false,
            created_at: new Date().toISOString(),
          },
        ]}
      />
    ),
  },
} satisfies Meta<typeof AppHeader>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
