'use client'

import { usePathname } from 'next/navigation'

/** Phones show either the list or one conversation. Wider screens show both. */
export function MessagingLayout({ sidebar, children }: { sidebar: React.ReactNode; children: React.ReactNode }) {
  const inConversation = usePathname().startsWith('/messages/')

  return (
    <div className="fixed inset-x-0 top-16 bottom-0 z-30 bg-page md:p-4">
      <div className="mx-auto flex h-full max-w-6xl overflow-hidden bg-surface md:rounded-panel">
        <aside
          aria-label="Conversations"
          className={`w-full shrink-0 flex-col border-rule md:flex md:w-80 md:border-r ${inConversation ? 'hidden' : 'flex'}`}
        >
          {sidebar}
        </aside>
        <main className={`min-w-0 flex-1 flex-col md:flex ${inConversation ? 'flex' : 'hidden'}`}>{children}</main>
      </div>
    </div>
  )
}
