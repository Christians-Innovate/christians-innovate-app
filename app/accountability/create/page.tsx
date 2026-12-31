import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { CreateGroupForm } from './create-group-form'

export default async function CreateGroupPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return redirect('/login')
  }

  return (
    <div className="min-h-screen bg-page">
      <div className="max-w-3xl mx-auto px-4 sm:px-8 py-6 sm:py-8">
        <header className="mb-8">
          <h1 className="font-title text-4xl sm:text-6xl tracking-tighter font-extrabold text-ink">Start a group</h1>
          <p className="text-ink-muted mt-2">A few people who pray for each other and ask how it is going.</p>
        </header>

        <div className="bg-surface rounded-panel p-5 sm:p-8">
          <CreateGroupForm />
        </div>
      </div>
    </div>
  )
}
