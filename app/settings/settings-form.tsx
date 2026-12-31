"use client"

import { useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import type { User as SupabaseUser } from '@supabase/supabase-js'
import { X } from 'lucide-react'
import Avatar from '@/components/Avatar/Avatar'
import Button, { buttonClasses } from '@/components/Button/Button'
import CheckboxRow from '@/components/CheckboxRow/CheckboxRow'
import Message from '@/components/Message/Message'
import PasswordField from '@/components/PasswordField/PasswordField'
import TextField from '@/components/TextField/TextField'
import { isStrongPassword } from '@/utils/password-rules'
import { createClient } from '@/utils/supabase/client'

interface Profile {
  id: string
  full_name: string | null
  avatar_url: string | null
  ci_updates: boolean
  bible_year: boolean
  skill_share: boolean
  referral: string | null
  skills: string[]
  interests: string[]
  looking_for_business_partner: boolean
  looking_for_accountability_partner: boolean
  bio: string | null
  linkedin_url: string | null
  facebook_url: string | null
  twitter_url: string | null
  website_url: string | null
  email_notifications_enabled: boolean
  daily_reminder_enabled: boolean
  meeting_reminder_enabled: boolean
  weekly_digest_enabled: boolean
  created_at: string
  updated_at: string
}

interface SettingsFormProps {
  user: SupabaseUser
  profile: Profile
}

type FormMessage = { type: 'success' | 'error'; text: string } | null

function Panel({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <section className="rounded-panel bg-surface p-5 sm:p-8">
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      {intro && <p className="mt-1 text-ink-muted">{intro}</p>}
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  )
}

/** A list you add to one word or phrase at a time. */
function WordList({ label, addLabel, words, onChange }: { label: string; addLabel: string; words: string[]; onChange: (words: string[]) => void }) {
  const [draft, setDraft] = useState('')

  const add = () => {
    const word = draft.trim()
    if (word && !words.includes(word)) onChange([...words, word])
    setDraft('')
  }

  return (
    <div className="space-y-3">
      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <TextField
            label={label}
            value={draft}
            enterKeyHint="done"
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return
              e.preventDefault()
              add()
            }}
          />
        </div>
        <Button variant="secondary" onClick={add} disabled={!draft.trim()} aria-label={addLabel}>
          Add
        </Button>
      </div>
      {words.length > 0 && (
        <ul aria-label={`Added: ${label.toLowerCase()}`} className="flex flex-wrap gap-2">
          {words.map((word) => (
            <li key={word} className="flex min-w-0 items-center rounded-control bg-accent-wash pl-3 font-medium text-accent-hover">
              <span className="min-w-0 break-words">{word}</span>
              <button
                type="button"
                aria-label={`Remove ${word}`}
                onClick={() => onChange(words.filter((item) => item !== word))}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control hover:bg-rule focus-visible:outline-2 focus-visible:outline-accent"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Three separate forms: a browser can't nest them, and an empty password box must never stop a profile from saving. */
export function SettingsForm({ user, profile }: SettingsFormProps) {
  return (
    <div className="space-y-2 sm:space-y-4">
      <ProfileForm user={user} profile={profile} />
      <EmailForm user={user} />
      <PasswordForm user={user} />
    </div>
  )
}

function ProfileForm({ user, profile }: SettingsFormProps) {
  const [fullName, setFullName] = useState(profile.full_name || user.user_metadata?.full_name || '')
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url || '')
  const [ciUpdates, setCiUpdates] = useState(profile.ci_updates)
  const [bibleYear, setBibleYear] = useState(profile.bible_year)
  const [skillShare, setSkillShare] = useState(profile.skill_share)
  const [bio, setBio] = useState(profile.bio || '')
  const [skills, setSkills] = useState<string[]>(profile.skills || [])
  const [interests, setInterests] = useState<string[]>(profile.interests || [])
  const [lookingForBusinessPartner, setLookingForBusinessPartner] = useState(profile.looking_for_business_partner)
  const [lookingForAccountabilityPartner, setLookingForAccountabilityPartner] = useState(profile.looking_for_accountability_partner)
  const [linkedinUrl, setLinkedinUrl] = useState(profile.linkedin_url || '')
  const [facebookUrl, setFacebookUrl] = useState(profile.facebook_url || '')
  const [twitterUrl, setTwitterUrl] = useState(profile.twitter_url || '')
  const [websiteUrl, setWebsiteUrl] = useState(profile.website_url || '')
  const [emailNotificationsEnabled, setEmailNotificationsEnabled] = useState(profile.email_notifications_enabled ?? true)
  const [dailyReminderEnabled, setDailyReminderEnabled] = useState(profile.daily_reminder_enabled ?? true)
  const [meetingReminderEnabled, setMeetingReminderEnabled] = useState(profile.meeting_reminder_enabled ?? true)
  const [weeklyDigestEnabled, setWeeklyDigestEnabled] = useState(profile.weekly_digest_enabled ?? true)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<FormMessage>(null)
  const [photoMessage, setPhotoMessage] = useState<FormMessage>(null)
  const supabase = createClient()
  const router = useRouter()

  async function uploadAvatar(event: React.ChangeEvent<HTMLInputElement>) {
    try {
      setUploading(true)
      setPhotoMessage(null)

      if (!event.target.files || event.target.files.length === 0) {
        return
      }

      const file = event.target.files[0]
      if (file.size > 5 * 1024 * 1024) {
        setPhotoMessage({ type: 'error', text: 'That photo is larger than 5 MB. Choose a smaller one.' })
        return
      }
      const fileExt = file.name.split('.').pop()
      const filePath = `${user.id}/avatar.${fileExt}`

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true })

      if (uploadError) {
        throw uploadError
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath)

      setAvatarUrl(publicUrl)
      setPhotoMessage({ type: 'success', text: 'Photo ready. Save your changes to keep it.' })
    } catch (error) {
      console.error('Error uploading avatar:', error)
      setPhotoMessage({ type: 'error', text: "Your photo wasn't uploaded. Please try again." })
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setMessage(null)

    try {
      // Update auth.users metadata (this will trigger sync to user_profiles via database trigger)
      const { error: authError } = await supabase.auth.updateUser({
        data: { full_name: fullName.trim() || null }
      })

      if (authError) {
        console.error('Auth update error:', authError)
        throw authError
      }

      // Update user_profiles (avatar, and full_name for immediate consistency)
      const { error: profileError } = await supabase
        .from('user_profiles')
        .update({
          full_name: fullName.trim() || null,
          avatar_url: avatarUrl || null,
          ci_updates: ciUpdates,
          bible_year: bibleYear,
          skill_share: skillShare,
          bio: bio.trim() || null,
          skills,
          interests,
          looking_for_business_partner: lookingForBusinessPartner,
          looking_for_accountability_partner: lookingForAccountabilityPartner,
          linkedin_url: linkedinUrl.trim() || null,
          facebook_url: facebookUrl.trim() || null,
          twitter_url: twitterUrl.trim() || null,
          website_url: websiteUrl.trim() || null,
          email_notifications_enabled: emailNotificationsEnabled,
          daily_reminder_enabled: dailyReminderEnabled,
          meeting_reminder_enabled: meetingReminderEnabled,
          weekly_digest_enabled: weeklyDigestEnabled,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user.id)

      if (profileError) {
        console.error('Profile update error:', {
          message: profileError.message,
          details: profileError.details,
          hint: profileError.hint,
          code: profileError.code
        })
        throw new Error(profileError.message || 'Failed to update profile')
      }

      setMessage({ type: 'success', text: 'Your changes are saved.' })
      router.refresh()
    } catch (error) {
      console.error('Error updating profile:', error)
      setMessage({ type: 'error', text: 'Your changes weren\'t saved. Please try again.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} aria-label="Profile and preferences" className="space-y-2 sm:space-y-4">
      <Panel title="Your profile" intro="Other members see this in the directory.">
        <div className="flex items-center gap-4">
          <Avatar name={fullName || user.email || 'You'} src={avatarUrl} size={80} />
          <div className="min-w-0">
            <label
              className={`${buttonClasses('secondary')} cursor-pointer has-disabled:cursor-wait has-disabled:opacity-50 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent`}
            >
              {uploading ? 'Uploading…' : avatarUrl ? 'Change photo' : 'Add a photo'}
              <input type="file" accept="image/*" onChange={uploadAvatar} disabled={uploading} className="sr-only" />
            </label>
            <p className="mt-1.5 text-sm text-ink-muted">JPG, PNG or GIF, up to 5 MB.</p>
          </div>
        </div>
        {photoMessage && <Message tone={photoMessage.type}>{photoMessage.text}</Message>}
        <TextField label="Full name" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        <TextField label="About you" multiline rows={4} value={bio} onChange={(e) => setBio(e.target.value)} />
        <WordList label="Skills" addLabel="Add skill" words={skills} onChange={setSkills} />
        <WordList label="Interests" addLabel="Add interest" words={interests} onChange={setInterests} />
      </Panel>

      <Panel title="Looking for" intro="Let others know who you would like to meet.">
        <div>
          <CheckboxRow
            label="A business partner"
            description="I'm open to building something together."
            checked={lookingForBusinessPartner}
            onChange={(e) => setLookingForBusinessPartner(e.target.checked)}
          />
          <CheckboxRow
            label="An accountability partner"
            description="I'd like someone to help me keep to my faith and goals."
            checked={lookingForAccountabilityPartner}
            onChange={(e) => setLookingForAccountabilityPartner(e.target.checked)}
          />
        </div>
      </Panel>

      <Panel title="Links" intro="Where else people can find you. Start each one with https://">
        {([
          ['LinkedIn', linkedinUrl, setLinkedinUrl, 'https://linkedin.com/in/yourname'],
          ['Facebook', facebookUrl, setFacebookUrl, 'https://facebook.com/yourname'],
          ['X (Twitter)', twitterUrl, setTwitterUrl, 'https://x.com/yourname'],
          ['Website', websiteUrl, setWebsiteUrl, 'https://yourwebsite.com'],
        ] as const).map(([label, value, setValue, placeholder]) => (
          <TextField
            key={label}
            label={label}
            type="url"
            inputMode="url"
            autoCapitalize="none"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={placeholder}
          />
        ))}
      </Panel>

      <Panel title="Emails">
        <div>
          <CheckboxRow
            label="Email me"
            description="Turn this off to stop every reminder below."
            checked={emailNotificationsEnabled}
            onChange={(e) => {
              const enabled = e.target.checked
              setEmailNotificationsEnabled(enabled)
              if (!enabled) {
                setDailyReminderEnabled(false)
                setMeetingReminderEnabled(false)
                setWeeklyDigestEnabled(false)
              }
            }}
          />
          <div className="ml-2.5 border-l-2 border-rule pl-5">
            <CheckboxRow
              label="Daily reading reminder"
              description="Every day at 8am UTC."
              disabled={!emailNotificationsEnabled}
              checked={dailyReminderEnabled && emailNotificationsEnabled}
              onChange={(e) => setDailyReminderEnabled(e.target.checked)}
            />
            <CheckboxRow
              label="Meeting reminders"
              description="The day before a community meeting."
              disabled={!emailNotificationsEnabled}
              checked={meetingReminderEnabled && emailNotificationsEnabled}
              onChange={(e) => setMeetingReminderEnabled(e.target.checked)}
            />
            <CheckboxRow
              label="Weekly digest"
              description="What happened in the community, on Mondays."
              disabled={!emailNotificationsEnabled}
              checked={weeklyDigestEnabled && emailNotificationsEnabled}
              onChange={(e) => setWeeklyDigestEnabled(e.target.checked)}
            />
          </div>
        </div>
        <fieldset>
          <legend className="font-semibold">Newsletters</legend>
          <CheckboxRow
            label="CI updates"
            description="News and events from Christians Innovate."
            checked={ciUpdates}
            onChange={(e) => setCiUpdates(e.target.checked)}
          />
          <CheckboxRow
            label="Bible in a year"
            description="Updates about the reading plans."
            checked={bibleYear}
            onChange={(e) => setBibleYear(e.target.checked)}
          />
          <CheckboxRow
            label="Skill share"
            description="Workshops and chances to teach or learn."
            checked={skillShare}
            onChange={(e) => setSkillShare(e.target.checked)}
          />
        </fieldset>
      </Panel>

      <div className="space-y-3 px-3 py-3 sm:px-0">
        {message && <Message tone={message.type}>{message.text}</Message>}
        <Button type="submit" disabled={uploading} pendingLabel={saving && 'Saving…'} className="w-full sm:w-auto">
          Save changes
        </Button>
      </div>
    </form>
  )
}

function EmailForm({ user }: { user: SupabaseUser }) {
  const [newEmail, setNewEmail] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<FormMessage>(null)
  const supabase = createClient()

  async function handleEmailChange(e: React.FormEvent) {
    e.preventDefault()
    setMessage(null)

    if (!newEmail || newEmail === user.email) {
      setMessage({ type: 'error', text: 'That is already your email address.' })
      return
    }

    setSaving(true)
    try {
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://app.christiansinnovate.com'
      const { error } = await supabase.auth.updateUser(
        { email: newEmail },
        { emailRedirectTo: `${siteUrl}/auth/confirm?type=email_change` }
      )
      if (error) {
        setMessage({ type: 'error', text: error.message })
        return
      }
      setMessage({
        type: 'success',
        text: `We sent a link to ${user.email} and another to ${newEmail}. Open both to finish the change.`,
      })
      setNewEmail('')
    } catch {
      setMessage({ type: 'error', text: 'Something went wrong. Please try again.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleEmailChange} aria-label="Email address">
      <Panel title="Email address" intro="To change it, open the link we send to your old and new addresses.">
        <p className="break-words">
          You log in with <span className="font-semibold">{user.email}</span>
        </p>
        <TextField
          label="New email address"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          value={newEmail}
          onChange={(e) => setNewEmail(e.target.value)}
          required
        />
        {message && <Message tone={message.type}>{message.text}</Message>}
        <Button type="submit" variant="secondary" pendingLabel={saving && 'Sending…'} className="w-full sm:w-auto">
          Send the links
        </Button>
      </Panel>
    </form>
  )
}

function PasswordForm({ user }: { user: SupabaseUser }) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<FormMessage>(null)
  const supabase = createClient()

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault()
    setMessage(null)

    if (!isStrongPassword(newPassword)) {
      setMessage({ type: 'error', text: 'Your new password needs everything on the list under it.' })
      return
    }
    if (newPassword !== confirmNewPassword) {
      setMessage({ type: 'error', text: 'The two new passwords are not the same.' })
      return
    }

    setSaving(true)
    try {
      // Verify current password first
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email!,
        password: currentPassword,
      })
      if (signInError) {
        setMessage({ type: 'error', text: 'Your current password is not right.' })
        return
      }

      const { error } = await supabase.auth.updateUser({ password: newPassword })
      if (error) {
        setMessage({ type: 'error', text: error.message })
        return
      }

      setMessage({ type: 'success', text: 'Your password is updated.' })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmNewPassword('')
    } catch {
      setMessage({ type: 'error', text: 'Something went wrong. Please try again.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handlePasswordChange} aria-label="Password">
      <Panel title="Password">
        {/* Tells a password manager which account the new password is for. */}
        <input type="email" name="username" autoComplete="username" value={user.email ?? ''} readOnly hidden />
        <PasswordField
          label="Current password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          required
        />
        <PasswordField
          label="New password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          showRules
          required
        />
        <PasswordField
          label="New password again"
          autoComplete="new-password"
          value={confirmNewPassword}
          onChange={(e) => setConfirmNewPassword(e.target.value)}
          error={confirmNewPassword.length >= newPassword.length && confirmNewPassword && confirmNewPassword !== newPassword ? 'The two new passwords are not the same.' : null}
          required
        />
        {message && <Message tone={message.type}>{message.text}</Message>}
        <Button type="submit" variant="secondary" pendingLabel={saving && 'Updating…'} className="w-full sm:w-auto">
          Update password
        </Button>
      </Panel>
    </form>
  )
}
