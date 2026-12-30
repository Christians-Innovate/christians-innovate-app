import { login } from './actions'
import Image from 'next/image'
import Link from 'next/link'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>
}) {
  const params = await searchParams

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-8 bg-page">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex justify-center mb-6 sm:mb-8">
          <Image
            src="/logo.png"
            alt="Christians Innovate"
            width={100}
            height={100}
            className="object-contain sm:w-[120px] sm:h-[120px]"
          />
        </div>

        {/* Form Container */}
        <div className="bg-surface rounded-panel p-6 sm:p-8">
          <h1 className="font-title text-4xl tracking-tighter font-extrabold text-center mb-6">
            Welcome Back
          </h1>

          {params?.message && (
            <div className="p-3 bg-caution-wash border border-danger/40 rounded-control text-danger text-sm mb-4">
              {params.message}
            </div>
          )}

          <form className="flex flex-col gap-3 sm:gap-4">
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Email
              </label>
              <input
                name="email"
                type="email"
                placeholder="your@email.com"
                className="w-full p-3 border border-rule-strong rounded-control"
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-ink">
                  Password
                </label>
                <Link href="/forgot-password" className="text-xs text-accent hover:text-accent-hover">
                  Forgot password?
                </Link>
              </div>
              <input
                name="password"
                type="password"
                placeholder="Your password"
                className="w-full p-3 border border-rule-strong rounded-control"
                required
              />
            </div>

            <button
              formAction={login}
              className="bg-accent text-white p-3 rounded-control hover:bg-accent-hover font-semibold mt-2"
            >
              Log In
            </button>
          </form>

          <p className="text-center text-sm text-ink-muted mt-6">
            Don't have an account?{' '}
            <Link href="/signup" className="text-accent hover:text-accent-hover font-medium">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}