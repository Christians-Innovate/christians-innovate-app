'use client'

import { useState } from 'react'
import Link from 'next/link'
import AuthScreen from '@/components/AuthScreen/AuthScreen'
import Button from '@/components/Button/Button'
import CheckboxRow from '@/components/CheckboxRow/CheckboxRow'
import Message from '@/components/Message/Message'
import PasswordField from '@/components/PasswordField/PasswordField'
import TextField from '@/components/TextField/TextField'
import { isStrongPassword } from '@/utils/password-rules'
import { signup } from './actions'

export default function SignupPage() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [password, setPassword] = useState('')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    if (!isStrongPassword(password)) {
      setError('Your password needs everything on the list under it.')
      return
    }

    setLoading(true)
    setError(null)
    // On success the server action moves on to the next screen.
    const result = await signup(formData)
    if (result?.error) {
      setError(result.error)
      setLoading(false)
    }
  }

  return (
    <AuthScreen
      title="Join the community"
      intro="Read the Bible in a year with other Christians who build things."
      footer={
        <>
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-accent underline underline-offset-4 hover:text-accent-hover">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <TextField label="Full name" name="name" autoComplete="name" required />
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          required
        />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          showRules
          required
        />
        <TextField label="Who referred you? (optional)" name="referral" />
        <fieldset>
          <legend className="font-semibold">Keep me posted about</legend>
          <CheckboxRow
            name="ci_updates"
            value="true"
            defaultChecked
            label="CI updates"
            description="News, events and community updates"
          />
          <CheckboxRow
            name="bible_year"
            value="true"
            defaultChecked
            label="Bible in a year"
            description="Reading through the whole Bible together"
          />
          <CheckboxRow
            name="skill_share"
            value="true"
            defaultChecked
            label="Skill share"
            description="Iron sharpens iron sessions"
          />
        </fieldset>
        {error && <Message>{error}</Message>}
        <Button type="submit" pendingLabel={loading && 'Creating your account'} className="w-full">
          Create account
        </Button>
      </form>
    </AuthScreen>
  )
}
