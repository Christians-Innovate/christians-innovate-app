'use server'

import { createEmailLinkClient } from '@/utils/supabase/server'

export async function requestPasswordReset(formData: FormData): Promise<void> {
  const email = String(formData.get('email') ?? '').trim()
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://app.christiansinnovate.com'

  const { error } = await createEmailLinkClient().auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl}/reset-password`,
  })

  // The page says the same thing either way, so it never reveals whether an account exists.
  if (error) console.error('Password reset email was not sent:', error.message)
}
