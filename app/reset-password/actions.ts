'use server'

import { redirect } from 'next/navigation'
import { isStrongPassword } from '@/utils/password-rules'
import { createClient } from '@/utils/supabase/server'

export async function resetPassword(formData: FormData): Promise<{ error: string }> {
  const password = String(formData.get('password') ?? '')

  if (password !== formData.get('confirm_password')) {
    return { error: 'The two passwords do not match.' }
  }
  if (!isStrongPassword(password)) {
    return { error: 'The password does not meet every requirement yet.' }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'This link has expired. Ask for a new one to continue.' }
  }

  const { error } = await supabase.auth.updateUser({ password })
  if (error) {
    return { error: error.message }
  }

  // Sign out so the user logs in fresh with their new password
  await supabase.auth.signOut()

  redirect('/login?message=' + encodeURIComponent('Password updated. Log in with your new password.'))
}
