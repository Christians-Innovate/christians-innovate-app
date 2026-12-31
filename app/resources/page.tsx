import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { ResourceUploadForm } from './resource-upload-form'
import { ResourceFilters } from './resource-filters'

export default async function ResourcesPage() {
  const supabase = await createClient()

  // Check auth
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return redirect('/login')
  }

  // Check if user is admin
  const { data: userRole } = await supabase
    .from('user_roles')
    .select('is_admin')
    .eq('user_id', user.id)
    .single()

  const isAdmin = userRole?.is_admin || false

  // Fetch all resources with user profiles
  const { data: allResources, error: fetchError } = await supabase
    .from('resources')
    .select(`
      *,
      user_profiles(
        full_name,
        avatar_url
      )
    `)
    .order('created_at', { ascending: false })

  if (fetchError) {
    console.error('Error fetching resources:', fetchError)
  }

  // Filter resources based on user role
  // Users see their own resources + active non-hidden community resources
  // Admins see all resources
  const userResources = allResources?.filter(r => r.user_id === user.id) || []
  const communityResources = allResources?.filter(r =>
    r.user_id !== user.id &&
    r.is_active &&
    !r.is_hidden
  ) || []

  const displayResources = isAdmin ? (allResources || []) : [...userResources, ...communityResources]


  return (
    <div className="min-h-screen bg-page py-6 sm:py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-title text-4xl sm:text-6xl tracking-tighter font-extrabold text-ink mb-2">Resources</h1>
          <p className="text-ink-muted">
            Templates, books and tools that have helped other members.
          </p>
        </div>

        {/* Create Form */}
        <div className="mb-8">
          <ResourceUploadForm />
        </div>

        {/* Resource List with Filters */}
        <ResourceFilters
          resources={displayResources}
          currentUserId={user.id}
          isAdmin={isAdmin}
        />
      </div>
    </div>
  )
}
