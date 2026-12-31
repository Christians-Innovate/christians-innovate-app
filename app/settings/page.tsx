import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { SettingsForm } from './settings-form'
import Message from '@/components/Message/Message'

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>
}) {
  const { notice } = await searchParams
  const supabase = await createClient()

  // Check auth
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return redirect('/login')
  }

  // Get user profile
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('user_id', user.id)
    .single()

  return (
    <div className="min-h-screen bg-page">
      <div className="mx-auto max-w-3xl px-2 py-6 sm:px-8 sm:py-8">
        <h1 className="mb-6 px-3 font-title text-4xl font-extrabold tracking-tighter sm:px-0 sm:text-6xl">Settings</h1>
        {notice === 'email-updated' && (
          <Message tone="success" className="mb-4">
            Your email address is updated.
          </Message>
        )}

        {/* Settings Form */}
        <SettingsForm
          user={user}
          profile={profile || {
            id: user.id,
            full_name: user.user_metadata?.full_name || null,
            avatar_url: null,
            ci_updates: false,
            bible_year: false,
            skill_share: false,
            referral: null,
            skills: [],
            interests: [],
            looking_for_business_partner: false,
            looking_for_accountability_partner: false,
            bio: null,
            linkedin_url: null,
            facebook_url: null,
            twitter_url: null,
            website_url: null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }}
        />
      </div>
    </div>
  )
}
