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
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 sm:py-8">
        <header className="mb-8">
          <h1 className="font-title text-5xl sm:text-6xl tracking-tighter font-extrabold text-ink">Create Accountability Group</h1>
          <p className="text-ink-muted mt-2">Set up your group and start inviting members</p>
        </header>

        <div className="bg-surface rounded-panel p-6">
          <CreateGroupForm />
        </div>
      </div>
    </div>
  )
}
