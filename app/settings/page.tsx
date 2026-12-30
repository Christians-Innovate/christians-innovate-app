import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { SettingsForm } from './settings-form'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default async function SettingsPage() {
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
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 sm:py-8">
        {/* Back button */}
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-accent hover:text-accent-hover mb-6 font-medium"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        {/* Header */}
        <div className="mb-8">
          <h1 className="font-title text-4xl tracking-tighter font-extrabold text-ink">Settings</h1>
          <p className="text-ink-muted mt-2">Manage your profile and preferences</p>
        </div>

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
