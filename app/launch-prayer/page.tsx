import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Message from '@/components/Message/Message'
import { CreatePostForm } from './create-post-form'
import { PostList } from './post-list'

export default async function LaunchPrayerPage() {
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

  // Fetch all posts with user profiles
  const { data: allPosts, error: fetchError } = await supabase
    .from('launch_prayer_posts')
    .select(`
      *,
      user_profiles(
        full_name,
        avatar_url
      )
    `)
    .order('created_at', { ascending: false })

  if (fetchError) {
    console.error('Error fetching launch prayer posts:', fetchError)
  }

  // Fetch user's own posts (including inactive ones)
  const userPosts = allPosts?.filter(post => post.user_id === user.id) || []

  // Fetch active, non-hidden posts from others
  const communityPosts = allPosts?.filter(post =>
    post.user_id !== user.id &&
    post.is_active &&
    !post.is_hidden
  ) || []

  // If admin, show all posts
  const displayPosts = isAdmin ? (allPosts || []) : [...userPosts, ...communityPosts]

  return (
    <div className="min-h-screen bg-page">
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 sm:py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-title text-4xl sm:text-6xl tracking-tighter font-extrabold text-ink mb-2">Launch & Prayer</h1>
          <p className="text-ink-muted">
            Ask for prayer, share what you are building, and give thanks together.
          </p>
        </div>

        {/* Create Post Form */}
        <div className="mb-8">
          <CreatePostForm />
        </div>

        {/* Load error */}
        {fetchError && (
          <Message className="mb-4">We could not load the posts. Refresh the page to try again.</Message>
        )}

        {/* Posts List */}
        <div>
          <h2 className="mb-4 text-3xl font-bold tracking-tight">From the community</h2>
          <PostList posts={displayPosts} currentUserId={user.id} isAdmin={isAdmin} />
        </div>
      </div>
    </div>
  )
}
