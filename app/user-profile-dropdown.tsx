'use client'

import { useState, useRef } from 'react'
import Link from 'next/link'
import Avatar from '@/components/Avatar/Avatar'
import { Settings, ChevronDown, Shield, LogOut, Loader2 } from 'lucide-react'
import { signOut } from '@/app/actions'
import { clearLocalSessionData } from '@/utils/auth/cleanup'
import { useDismiss } from '@/utils/use-dismiss'

interface UserProfileDropdownProps {
  fullName: string | null
  avatarUrl: string | null
  isAdmin?: boolean
}

export function UserProfileDropdown({ fullName, avatarUrl, isAdmin }: UserProfileDropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useDismiss(isOpen, dropdownRef, () => setIsOpen(false))

  const handleSignOut = async () => {
    setIsSigningOut(true)
    try {
      await clearLocalSessionData()
      await signOut()
    } catch (error) {
      console.error('Sign out failed:', error)
      setIsSigningOut(false)
    }
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Your profile"
        aria-expanded={isOpen}
        className="flex items-center gap-1.5 rounded-full p-1 pr-2 hover:bg-accent-wash focus-visible:outline-2 focus-visible:outline-accent"
      >
        <Avatar name={fullName || 'Member'} src={avatarUrl} size={36} />
        <ChevronDown aria-hidden="true" className={`h-4 w-4 text-ink-muted transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-surface border border-rule rounded-control shadow-lg py-1 z-50">
          <Link
            href="/settings"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-2 px-4 py-2.5 text-ink hover:bg-accent-wash transition"
          >
            <Settings className="h-4 w-4" />
            Settings
          </Link>

          {isAdmin && (
            <Link
              href="/admin/dashboard"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2 px-4 py-2.5 text-ink hover:bg-accent-wash transition"
            >
              <Shield className="h-4 w-4" />
              Admin
            </Link>
          )}

          <div className="border-t border-rule my-1" />

          <button
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
            className="w-full flex items-center gap-2 px-4 py-2.5 text-ink hover:bg-accent-wash transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSigningOut ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogOut className="h-4 w-4" />
            )}
            {isSigningOut ? 'Signing out...' : 'Sign out'}
          </button>
        </div>
      )}
    </div>
  )
}
