import Link from 'next/link'
import { buttonClasses } from '@/components/Button/Button'

export default function MessagesPage() {
  return (
    <div className="flex h-full flex-col items-center justify-center p-8 text-center">
      <h2 className="font-title text-3xl font-extrabold tracking-tight">Pick a conversation</h2>
      <p className="mt-2 mb-5 max-w-xs text-ink-muted">Or find someone in the directory and ask to connect.</p>
      <Link href="/directory" className={buttonClasses('secondary')}>Open the directory</Link>
    </div>
  )
}
