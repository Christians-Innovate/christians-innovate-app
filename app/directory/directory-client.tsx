'use client'

import Avatar from '@/components/Avatar/Avatar'
import Button from '@/components/Button/Button'
import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Search, X } from 'lucide-react'
import { sendGroupInvitation } from '@/app/accountability/actions'
import { sendMessageRequest, acceptAndOpenConversation, navigateToConversation } from '@/app/messages/actions'

interface UserProfile {
  id: string
  user_id: string
  full_name: string | null
  avatar_url: string | null
  bio: string | null
  skills: string[]
  interests: string[]
  looking_for_business_partner: boolean
  looking_for_accountability_partner: boolean
  linkedin_url: string | null
  facebook_url: string | null
  twitter_url: string | null
  website_url: string | null
}

interface OwnedGroup {
  id: string
  name: string
}

interface Conversation {
  id: string
  status: 'pending' | 'accepted'
  requestedBy: string | null
}

interface DirectoryClientProps {
  profiles: UserProfile[]
  currentUserId: string
  ownedGroups: OwnedGroup[]
  membershipByGroup: Record<string, string[]>
  pendingByGroup: Record<string, string[]>
  conversationByUserId: Record<string, Conversation>
}

const SEARCH_DEBOUNCE_MS = 250

export function filterProfiles(profiles: UserProfile[], query: string): UserProfile[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (terms.length === 0) return profiles

  return profiles.filter(profile => {
    const haystack = [
      profile.full_name,
      profile.bio,
      ...(profile.skills || []),
      ...(profile.interests || []),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
    return terms.every(term => haystack.includes(term))
  })
}

/** The one thing you can do next with this person: ask to talk, wait, accept, or talk. */
function MessageAction({ userId, currentUserId, conversation }: { userId: string; currentUserId: string; conversation?: Conversation }) {
  if (conversation?.status === 'pending' && conversation.requestedBy === currentUserId) {
    return <Button variant="secondary" className="w-full" disabled>Request Sent</Button>
  }
  const [action, label] = !conversation
    ? [sendMessageRequest.bind(null, userId), 'Connect'] as const
    : conversation.status === 'accepted'
      ? [navigateToConversation.bind(null, conversation.id), 'Message'] as const
      : [acceptAndOpenConversation.bind(null, conversation.id), 'Accept Request'] as const
  return (
    <form action={action}>
      <Button type="submit" className="w-full">{label}</Button>
    </form>
  )
}

export function DirectoryClient({ profiles, currentUserId, ownedGroups, membershipByGroup, pendingByGroup, conversationByUserId }: DirectoryClientProps) {
  const router = useRouter()
  const [expandedSkills, setExpandedSkills] = useState<Set<string>>(new Set())
  const [expandedInterests, setExpandedInterests] = useState<Set<string>>(new Set())
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  // Modal state
  const [modalTarget, setModalTarget] = useState<{ userId: string; userName: string } | null>(null)
  const [invitingGroupId, setInvitingGroupId] = useState<string | null>(null)
  // Track locally sent invites: groupId -> Set of userIds
  const [sentInvites, setSentInvites] = useState<Record<string, Set<string>>>({})

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [searchQuery])

  const filteredProfiles = useMemo(() => filterProfiles(profiles, debouncedQuery), [profiles, debouncedQuery])
  const isSearching = debouncedQuery.trim().length > 0

  const clearSearch = () => {
    setSearchQuery('')
    setDebouncedQuery('')
  }

  const openModal = (userId: string, userName: string) => setModalTarget({ userId, userName })
  const closeModal = () => { setModalTarget(null); setInvitingGroupId(null) }

  const handleInvite = async (groupId: string) => {
    if (!modalTarget) return
    setInvitingGroupId(groupId)
    try {
      const result = await sendGroupInvitation(modalTarget.userId, groupId)
      if (result.error) {
        setToastMessage({ text: result.error, type: 'error' })
      } else {
        setSentInvites(prev => ({
          ...prev,
          [groupId]: new Set([...(prev[groupId] || []), modalTarget.userId]),
        }))
        setToastMessage({ text: `Invitation sent to ${modalTarget.userName || 'member'}!`, type: 'success' })
        closeModal()
        router.refresh()
      }
    } catch {
      setToastMessage({ text: 'Failed to send invitation', type: 'error' })
    } finally {
      setInvitingGroupId(null)
      setTimeout(() => setToastMessage(null), 3000)
    }
  }

  const toggleSkillsExpanded = (profileId: string) => {
    setExpandedSkills(prev => {
      const next = new Set(prev)
      if (next.has(profileId)) {
        next.delete(profileId)
      } else {
        next.add(profileId)
      }
      return next
    })
  }

  const toggleInterestsExpanded = (profileId: string) => {
    setExpandedInterests(prev => {
      const next = new Set(prev)
      if (next.has(profileId)) {
        next.delete(profileId)
      } else {
        next.add(profileId)
      }
      return next
    })
  }

  return (
    <>
    <div className="min-h-screen bg-page py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-title text-5xl sm:text-6xl tracking-tighter font-extrabold text-ink mb-2">Directory</h1>
          <p className="text-ink-muted">
            Find members by what they do and what they are looking for.
          </p>
        </div>

        <p className="mb-6 text-lg">
          {profiles.length} {profiles.length === 1 ? 'member' : 'members'}.{' '}
          {profiles.filter(p => p.looking_for_business_partner).length} looking for a business partner,{' '}
          {profiles.filter(p => p.looking_for_accountability_partner).length} for an accountability partner.
        </p>

        <div className="mb-6" role="search">
          <label htmlFor="member-search" className="sr-only">
            Search members by name, skills, or interests
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
            <input
              id="member-search"
              type="search"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={e => { if (e.key === 'Escape') clearSearch() }}
              placeholder="Search by name, skills, or interests..."
              autoComplete="off"
              aria-controls="member-grid"
              className="min-h-12 w-full rounded-control border border-rule-strong bg-surface pr-12 pl-12 text-base placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent [&::-webkit-search-cancel-button]:hidden"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                className="absolute top-1/2 right-0.5 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-control text-ink-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </div>
          <p className="sr-only" role="status" aria-live="polite">
            {isSearching ? `${filteredProfiles.length} of ${profiles.length} members match your search` : ''}
          </p>
          {isSearching && (
            <p className="mt-2 text-ink-muted" aria-hidden="true">
              Showing {filteredProfiles.length} of {profiles.length} members
            </p>
          )}
        </div>

        {/* Member Grid */}
        <div id="member-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-4">
          {filteredProfiles.map((profile) => {
            const skillsExpanded = expandedSkills.has(profile.id)
            const interestsExpanded = expandedInterests.has(profile.id)

            const lookingFor = [
              profile.looking_for_business_partner && 'a business partner',
              profile.looking_for_accountability_partner && 'an accountability partner',
            ].filter(Boolean)

            return (
              <div
                key={profile.id}
                className="flex flex-col gap-4 rounded-panel bg-surface p-6"
              >
                <div className="flex items-center gap-4">
                  <Avatar name={profile.full_name || 'Anonymous User'} src={profile.avatar_url} size={64} />
                  <div className="min-w-0 flex-1">
                    <h2 className="text-xl leading-tight font-bold break-words">
                      {profile.full_name || 'Anonymous User'}
                    </h2>
                    {profile.user_id === currentUserId && <p className="text-sm text-ink-muted">You</p>}
                  </div>
                </div>

                {lookingFor.length > 0 && (
                  <p className="font-semibold">Looking for {lookingFor.join(' and ')}</p>
                )}

                {profile.bio && <p className="line-clamp-4">{profile.bio}</p>}

                {/* Skills */}
                {profile.skills && profile.skills.length > 0 && (
                  <div>
                    <p className="mb-1.5 text-sm text-ink-muted">Skills</p>
                    <div className="flex flex-wrap gap-1">
                      {(skillsExpanded ? profile.skills : profile.skills.slice(0, 3)).map((skill, index) => (
                        <span
                          key={index}
                          className="rounded-lg bg-page px-2.5 py-1 text-sm"
                        >
                          {skill}
                        </span>
                      ))}
                      {profile.skills.length > 3 && (
                        <button
                          onClick={() => toggleSkillsExpanded(profile.id)}
                          className="rounded-lg px-2.5 py-1 text-sm font-semibold text-accent hover:bg-accent-wash"
                        >
                          {skillsExpanded ? 'Show less' : `+${profile.skills.length - 3} more`}
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Interests */}
                {profile.interests && profile.interests.length > 0 && (
                  <div>
                    <p className="mb-1.5 text-sm text-ink-muted">Interests</p>
                    <div className="flex flex-wrap gap-1">
                      {(interestsExpanded ? profile.interests : profile.interests.slice(0, 3)).map((interest, index) => (
                        <span
                          key={index}
                          className="rounded-lg bg-page px-2.5 py-1 text-sm"
                        >
                          {interest}
                        </span>
                      ))}
                      {profile.interests.length > 3 && (
                        <button
                          onClick={() => toggleInterestsExpanded(profile.id)}
                          className="rounded-lg px-2.5 py-1 text-sm font-semibold text-accent hover:bg-accent-wash"
                        >
                          {interestsExpanded ? 'Show less' : `+${profile.interests.length - 3} more`}
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {(() => {
                  const socialLinks = [
                    { url: profile.linkedin_url, label: 'LinkedIn' },
                    { url: profile.facebook_url, label: 'Facebook' },
                    { url: profile.twitter_url, label: 'Twitter' },
                    { url: profile.website_url, label: 'Website' },
                  ].filter(link => link.url)

                  return socialLinks.length > 0 && (
                    <p className="flex flex-wrap gap-x-4 gap-y-1">
                      {socialLinks.map((link) => (
                        <a
                          key={link.label}
                          href={link.url!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-accent underline underline-offset-4 hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-accent"
                        >
                          {link.label}
                        </a>
                      ))}
                    </p>
                  )
                })()}

                {profile.user_id !== currentUserId && (
                  <div className="mt-auto space-y-2 pt-2">
                    <MessageAction
                      userId={profile.user_id}
                      currentUserId={currentUserId}
                      conversation={conversationByUserId[profile.user_id]}
                    />
                    {ownedGroups.length > 0 && (
                      <Button
                        variant="secondary"
                        className="w-full"
                        onClick={() => openModal(profile.user_id, profile.full_name || 'Member')}
                      >
                        Invite to group
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {profiles.length === 0 && (
          <p className="rounded-panel bg-surface p-8 text-lg">No members yet. Fill in your profile to be the first.</p>
        )}

        {profiles.length > 0 && filteredProfiles.length === 0 && (
          <div className="rounded-panel bg-surface p-6 sm:p-8">
            <h2 className="text-xl font-bold">No members found matching your search</h2>
            <p className="mt-1 mb-4 text-ink-muted">Try a different name, skill, or interest.</p>
            <Button onClick={clearSearch}>Reset filters</Button>
          </div>
        )}
      </div>
    </div>

      {/* Group picker modal */}
      {modalTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 px-4" onClick={closeModal}>
          <div className="bg-surface rounded-panel shadow-xl w-full max-w-sm overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-rule">
              <div>
                <h3 className="text-base font-semibold text-ink">Invite to Group</h3>
                <p className="text-sm text-ink-muted mt-0.5">Select a group for {modalTarget.userName}</p>
              </div>
              <button onClick={closeModal} aria-label="Close" className="p-1.5 rounded-control text-ink-muted hover:text-ink-muted hover:bg-accent-wash transition">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-3 space-y-2 max-h-72 overflow-y-auto">
              {ownedGroups.map(group => {
                const isMember = (membershipByGroup[group.id] || []).includes(modalTarget.userId)
                const isPending = (pendingByGroup[group.id] || []).includes(modalTarget.userId) || sentInvites[group.id]?.has(modalTarget.userId)
                const disabled = isMember || isPending || invitingGroupId === group.id

                return (
                  <button
                    key={group.id}
                    onClick={() => !disabled && handleInvite(group.id)}
                    disabled={disabled}
                    className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-panel text-left transition ${
                      disabled
                        ? 'bg-page cursor-not-allowed opacity-60'
                        : 'hover:bg-accent-wash border border-transparent hover:border-rule'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-sm font-medium text-ink truncate">{group.name}</span>
                    </div>
                    <span className="flex-shrink-0 text-xs font-medium">
                      {invitingGroupId === group.id ? (
                        <Loader2 className="h-4 w-4 animate-spin text-accent" />
                      ) : isMember ? (
                        <span className="text-ink-muted">Member</span>
                      ) : isPending ? (
                        <span className="flex items-center gap-1 text-danger">Pending</span>
                      ) : (
                        <span className="text-accent">Invite</span>
                      )}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Toast notification */}
      {toastMessage && (
        <div className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-panel shadow-lg text-sm font-medium text-white transition-all ${toastMessage.type === 'success' ? 'bg-success' : 'bg-danger'
          }`}>
          {toastMessage.text}
        </div>
      )}
    </>
  )
}
