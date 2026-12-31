import Link from 'next/link'
import AuthScreen from '@/components/AuthScreen/AuthScreen'
import Message from '@/components/Message/Message'
import PasswordField from '@/components/PasswordField/PasswordField'
import SubmitButton from '@/components/SubmitButton/SubmitButton'
import TextField from '@/components/TextField/TextField'
import { login } from './actions'

const link = 'font-semibold text-accent underline underline-offset-4 hover:text-accent-hover'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string; error?: string }>
}) {
  const { message, error } = await searchParams

  return (
    <AuthScreen
      title="Welcome back"
      footer={
        <>
          New here?{' '}
          <Link href="/signup" className={link}>
            Create an account
          </Link>
        </>
      }
    >
      <form action={login} className="space-y-4">
        {error && <Message>{error}</Message>}
        {!error && message && <Message tone="info">{message}</Message>}
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          required
        />
        <PasswordField label="Password" name="password" autoComplete="current-password" required />
        <SubmitButton pendingLabel="Logging in" className="w-full">
          Log in
        </SubmitButton>
        <Link
          href="/forgot-password"
          className="flex min-h-11 items-center justify-center rounded-control font-semibold text-accent hover:bg-accent-wash focus-visible:outline-2 focus-visible:outline-accent"
        >
          Forgot your password?
        </Link>
      </form>
    </AuthScreen>
  )
}
