import CommunityPanel, { type CommunityPost } from '@/components/CommunityPanel/CommunityPanel'
import { createClient } from '@/utils/supabase/server'

/** The newest prayer request and launch from other members. */
export async function CommunityPanels({ userId }: { userId: string }) {
  const supabase = await createClient()

  const newest = async (type: 'prayer' | 'launch'): Promise<CommunityPost | null> => {
    const { data, error } = await supabase
      .from('launch_prayer_posts')
      .select('title, content, user_profiles(full_name, avatar_url)')
      .eq('type', type)
      .eq('is_active', true)
      .eq('is_hidden', false)
      .neq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error) console.error(`Failed to fetch the newest ${type} post:`, error)
    if (!data) return null
    // Supabase types a joined row as an array, but returns one object for a to-one join.
    const profile = [data.user_profiles].flat()[0]
    return {
      author: profile?.full_name || 'Anonymous',
      avatarUrl: profile?.avatar_url ?? null,
      title: data.title,
      content: data.content,
    }
  }

  const [prayer, launch] = await Promise.all([newest('prayer'), newest('launch')])

  return (
    <div className="grid gap-2 sm:gap-4 md:grid-cols-2">
      <CommunityPanel kind="prayer" post={prayer} />
      <CommunityPanel kind="launch" post={launch} />
    </div>
  )
}
