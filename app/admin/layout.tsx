import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { AdminNav } from './admin-nav'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  // Check if user is authenticated
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Check if user is an admin from database
  const { data: userRole } = await supabase
    .from('user_roles')
    .select('is_admin')
    .eq('user_id', user.id)
    .single()

  if (!userRole?.is_admin) {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-page">
      <AdminNav />
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-8">
        {children}
      </main>
    </div>
  )
}
