import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import type { ComponentType, ReactNode } from 'react'
import * as AppHeader from '@/components/AppHeader/AppHeader.stories'
import * as AuthScreen from '@/components/AuthScreen/AuthScreen.stories'
import * as Avatar from '@/components/Avatar/Avatar.stories'
import * as Button from '@/components/Button/Button.stories'
import * as CheckboxRow from '@/components/CheckboxRow/CheckboxRow.stories'
import * as CommunityPanel from '@/components/CommunityPanel/CommunityPanel.stories'
import * as EmailPreview from '@/components/EmailPreview/EmailPreview.stories'
import * as LocalTime from '@/components/LocalTime/LocalTime.stories'
import * as Message from '@/components/Message/Message.stories'
import * as MonthWindow from '@/components/MonthWindow/MonthWindow.stories'
import * as NavMenu from '@/components/NavMenu/NavMenu.stories'
import * as Passage from '@/components/Passage/Passage.stories'
import * as PasswordField from '@/components/PasswordField/PasswordField.stories'
import * as Post from '@/components/Post/Post.stories'
import * as ReadingRow from '@/components/ReadingRow/ReadingRow.stories'
import * as SegmentedControl from '@/components/SegmentedControl/SegmentedControl.stories'
import * as SelectField from '@/components/SelectField/SelectField.stories'
import * as SubmitButton from '@/components/SubmitButton/SubmitButton.stories'
import * as TextField from '@/components/TextField/TextField.stories'
import * as WeekStrip from '@/components/WeekStrip/WeekStrip.stories'
import * as WindowArcade from '@/components/WindowArcade/WindowArcade.stories'
import * as Forms from '../app/Forms.stories'
import ComponentMap, { type PageInfo } from './ComponentMap'
import { buildImportGraph } from './import-graph'

declare global {
  interface ImportMeta {
    glob(patterns: string[], options: object): Record<string, string>
  }
}

// Reads the app's own source, so the map changes when the code does
const files = import.meta.glob(
  // app/page.tsx only redirects, so it has nothing to show
  ['../../app/**/*.tsx', '../../components/**/*.tsx', '!../../app/page.tsx', '!../../**/*.test.tsx', '!../../**/*.stories.tsx'],
  { query: '?raw', import: 'default', eager: true },
)
const graph = buildImportGraph(
  Object.fromEntries(Object.entries(files).map(([path, source]) => [path.replace('../../', ''), source])),
)

const pageInfo: Record<string, PageInfo> = {
  'app/dashboard/page.tsx': { label: 'Today', story: 'screens-member--today' },
  'app/dashboard/day/[dayId]/page.tsx': { label: 'Reading', story: 'screens-member--reading' },
  'app/launch-prayer/page.tsx': { label: 'Launch & Prayer', story: 'screens-member--launch-and-prayer' },
  'app/directory/page.tsx': { label: 'Directory', story: 'screens-member--directory' },
  'app/resources/page.tsx': { label: 'Resources', story: 'screens-member--resources' },
  'app/accountability/page.tsx': { label: 'Accountability', story: 'screens-member--accountability' },
  'app/accountability/discover/page.tsx': { label: 'Find a group' },
  'app/accountability/create/page.tsx': { label: 'New group', story: 'screens-account--create-group' },
  'app/messages/page.tsx': { label: 'Messages', story: 'screens-messages--inbox' },
  'app/messages/[conversationId]/page.tsx': { label: 'Conversation', story: 'screens-messages--conversation' },
  'app/messages/layout.tsx': { label: 'Every message page' },
  'app/layout.tsx': { label: 'Every page' },
  'app/onboarding/page.tsx': { label: 'Onboarding', story: 'screens-account--onboarding' },
  'app/onboarding/success/page.tsx': { label: 'Onboarding done', story: 'screens-account--onboarding-done' },
  'app/login/page.tsx': { label: 'Log in', story: 'screens-account--log-in' },
  'app/signup/page.tsx': { label: 'Sign up', story: 'screens-account--sign-up' },
  'app/forgot-password/page.tsx': { label: 'Forgot password', story: 'screens-account--forgot-password' },
  'app/reset-password/page.tsx': { label: 'Reset password', story: 'screens-account--reset-password' },
  'app/settings/page.tsx': { label: 'Settings', story: 'screens-account--settings' },
  'app/unsubscribe/[token]/page.tsx': { label: 'Unsubscribe', story: 'screens-account--unsubscribe' },
  'app/admin/dashboard/page.tsx': { label: 'Admin overview', story: 'screens-admin--dashboard' },
  'app/admin/plans/page.tsx': { label: 'Admin plans', story: 'screens-admin--plans' },
  'app/admin/plans/[id]/page.tsx': { label: 'Admin plan days', story: 'screens-admin--plan-days' },
  'app/admin/meetings/page.tsx': { label: 'Admin meetings', story: 'screens-admin--meetings' },
  'app/admin/members/page.tsx': { label: 'Admin members', story: 'screens-admin--members' },
  'app/admin/inbox/page.tsx': { label: 'Admin inbox', story: 'screens-admin--inbox' },
  'app/admin/email/page.tsx': { label: 'Admin email' },
  'app/admin/email/broadcast/page.tsx': { label: 'Admin broadcast', story: 'screens-admin--broadcast' },
  'app/admin/email/logs/page.tsx': { label: 'Admin email logs', story: 'screens-admin--email-logs' },
  'app/admin/email/mailing-list/page.tsx': { label: 'Admin mailing list', story: 'screens-admin--mailing-list' },
  'app/admin/email/scheduled-jobs/page.tsx': { label: 'Admin scheduled emails', story: 'screens-admin--scheduled-jobs' },
  'app/admin/email/templates/page.tsx': { label: 'Admin email templates', story: 'screens-admin--email-templates' },
  'app/admin/email/templates/new/page.tsx': { label: 'Admin new template' },
  'app/admin/email/templates/[id]/edit/page.tsx': { label: 'Admin edit template', story: 'screens-admin--edit-template' },
}

interface StoryFile {
  default: { component?: unknown; args?: object }
}
interface Example {
  args?: object
  render?: unknown
}

/** Draws an example from the Components section. */
function example(file: StoryFile, { args, render }: Example, extraArgs?: object): ReactNode {
  const Component = (render ?? file.default.component) as ComponentType<object>
  return <Component {...file.default.args} {...args} {...extraArgs} />
}

const previews: Record<string, ReactNode> = {
  AppHeader: example(AppHeader, AppHeader.Default),
  AuthScreen: example(AuthScreen, AuthScreen.Default),
  Avatar: example(Avatar, Avatar.Initials),
  Button: (
    <div className="flex gap-2">
      {example(Button, Button.Primary)}
      {example(Button, Button.Secondary)}
    </div>
  ),
  Card: example(Forms, Forms.CardWithSlots),
  CheckboxGroup: example(Forms, Forms.Checkboxes),
  CheckboxRow: example(CheckboxRow, CheckboxRow.WithDescription),
  CommunityPanel: example(CommunityPanel, CommunityPanel.Prayer),
  DynamicInput: example(Forms, Forms.TextInput),
  EmailPreview: example(EmailPreview, EmailPreview.PlainMessage),
  LocalTime: example(LocalTime, LocalTime.Default),
  Message: example(Message, Message.Success),
  MonthWindow: example(MonthWindow, MonthWindow.PartWay, { className: 'w-40' }),
  NavMenu: example(NavMenu, NavMenu.Closed),
  Passage: example(Passage, Passage.VerseByVerse),
  PasswordField: example(PasswordField, PasswordField.Default),
  PhotoInput: example(Forms, Forms.Photo),
  Post: example(Post, Post.Launch),
  ProgressBar: example(Forms, Forms.Progress),
  ReadingRow: example(ReadingRow, ReadingRow.Today),
  SegmentedControl: example(SegmentedControl, SegmentedControl.TwoViews),
  SelectField: example(SelectField, SelectField.Default),
  SubmitButton: example(SubmitButton, SubmitButton.Default),
  TagInput: example(Forms, Forms.Tags),
  TextField: example(TextField, TextField.Default),
  WeekStrip: <div className="rounded-panel bg-accent p-4">{example(WeekStrip, WeekStrip.Default)}</div>,
  WindowArcade: example(WindowArcade, WindowArcade.Year),
}

const meta = {
  title: 'Map',
  component: ComponentMap,
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  args: { graph, pageInfo, previews },
} satisfies Meta<typeof ComponentMap>
export default meta

type Story = StoryObj<typeof meta>

export const Everything: Story = {}
export const TodayPage: Story = { args: { initialSelection: 'app/dashboard/page.tsx' } }
export const ReadingPage: Story = { args: { initialSelection: 'app/dashboard/day/[dayId]/page.tsx' } }
