import { createClient } from '@/utils/supabase/server'
import { ResetPasswordForm } from './reset-password-form'

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ link?: string }> }) {
  const { link } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // After a failed link, whoever is already signed in here may not be the person who asked for it.
  return <ResetPasswordForm signedInEmail={link === 'expired' ? null : user?.email ?? null} />
}
