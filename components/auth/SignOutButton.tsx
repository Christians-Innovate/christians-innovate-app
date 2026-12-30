'use client';

import { useState } from 'react';
import { LogOut, Loader2 } from 'lucide-react';
import { signOut } from '@/app/actions';
import { clearLocalSessionData } from '@/utils/auth/cleanup';

/**
 * @component SignOutButton
 * @description Orchestrates a secure sign-out by clearing browser storage before server-side session invalidation.
 * Pillar: Security - Prevents PII leakage by ensuring cleanup happens before redirect.
 */
export function SignOutButton() {
  const [isPending, setIsPending] = useState(false);

  const handleSignOut = async () => {
    setIsPending(true);
    try {
      // 1. Clear LocalStorage and IndexedDB (Browser side)
      await clearLocalSessionData();
      
      // 2. Trigger Server Action for session invalidation and redirect
      await signOut();
    } catch (error) {
      console.error('Sign out failed:', error);
      setIsPending(false);
    }
  };

  return (
    <button
      onClick={handleSignOut}
      disabled={isPending}
      className="flex min-h-11 w-full items-center gap-2 rounded-control px-3.5 font-medium hover:bg-accent-wash focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
    >
      {isPending ? (
        <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
      ) : (
        <LogOut aria-hidden="true" className="h-4 w-4" />
      )}
      {isPending ? 'Signing out' : 'Sign out'}
    </button>
  );
}
