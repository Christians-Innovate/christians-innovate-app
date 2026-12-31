import type { ReactNode } from 'react';
import Image from 'next/image';

interface AuthScreenProps {
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  /** A quiet line under the form, e.g. "Already have an account?". */
  footer?: ReactNode;
}

/** One panel under the logo: signing in, passwords and unsubscribing. Sits at the top on phones so the keyboard does not cover it. */
const AuthScreen = ({ title, intro, children, footer }: AuthScreenProps) => (
  <main className="flex min-h-dvh flex-col items-center px-2 py-6 sm:justify-center sm:p-8">
    <Image src="/logo.png" alt="Christians Innovate" width={112} height={90} priority className="mb-5 h-auto w-24 sm:w-28" />
    <div className="w-full max-w-md rounded-panel bg-surface px-5 py-7 sm:p-8">
      <h1 className="font-title text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-4xl">{title}</h1>
      {intro && <p className="mt-2 text-ink-muted">{intro}</p>}
      {children && <div className="mt-6">{children}</div>}
      {footer && <div className="mt-6 text-ink-muted">{footer}</div>}
    </div>
  </main>
);

export default AuthScreen;
