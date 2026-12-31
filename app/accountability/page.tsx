import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import AccountabilityHub from '@/components/accountability-hub'
import { PendingInvitations } from '@/components/pending-invitations'
import { PendingJoinRequests } from '@/components/pending-join-requests'
import { buttonClasses } from '@/components/Button/Button'
import Link from 'next/link'

export default async function AccountabilityPage({
  searchParams,
}: {
  searchParams: Promise<{ group?: string }>
}) {
  const supabase = await createClient()
  const { group: selectedGroupId } = await searchParams

  // Check Auth
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return redirect('/login')
  }

  // Get all groups the user belongs to (via junction table)
  const { data: memberships } = await supabase
    .from('user_group_memberships')
    .select('accountability_groups(id, name, target_objective, created_by, rhythm_config, created_at, updated_at)')
    .eq('user_id', user.id)

  type GroupRow = {
    id: string
    name: string
    target_objective: string
    created_by: string
    rhythm_config: { frequency: string; day: string; time: string } | null
    created_at: string
    updated_at: string
  }

  const userGroups = (memberships || [])
    .map(m => m.accountability_groups as unknown as GroupRow)
    .filter(Boolean)

  // Fetch pending join requests for groups the user created
  const createdGroupIds = userGroups.filter(g => g.created_by === user.id).map(g => g.id)
  let pendingJoinRequests: Array<{ id: string; group_id: string; requester_id: string; created_at: string; message: string | null }> = []
  if (createdGroupIds.length > 0) {
    const { data: joinReqs } = await supabase
      .from('group_join_requests')
      .select('id, group_id, requester_id, created_at, message')
      .in('group_id', createdGroupIds)
      .eq('status', 'pending')
    pendingJoinRequests = joinReqs || []
  }

  // Batch fetch requester profiles
  const requesterIds = [...new Set(pendingJoinRequests.map(r => r.requester_id))]
  const { data: requesterProfiles } = requesterIds.length > 0
    ? await supabase.from('user_profiles').select('user_id, full_name, avatar_url').in('user_id', requesterIds)
    : { data: [] as { user_id: string; full_name: string | null; avatar_url: string | null }[] }
  const requesterProfilesById = new Map((requesterProfiles || []).map(p => [p.user_id, p]))

  // Invitations to this user's next group. Members of one group can be invited to another.
  const { data: rawInvitations } = await supabase
    .from('group_invitations')
    .select('*')
    .eq('invited_user_id', user.id)
    .eq('status', 'pending')
    .order('created_at', { ascending: false })

  const invitationsList = rawInvitations || []

  // Batch-fetch groups and inviters to avoid N+1 queries
  const groupIds = [...new Set(invitationsList.map(inv => inv.group_id).filter(Boolean))]
  const inviterIds = [...new Set(invitationsList.map(inv => inv.invited_by).filter(Boolean))]

  const [groupsResult, invitersResult] = await Promise.all([
    groupIds.length > 0
      ? supabase.from('accountability_groups').select('id, name, target_objective').in('id', groupIds)
      : Promise.resolve({ data: [] }),
    inviterIds.length > 0
      ? supabase.from('user_profiles').select('user_id, full_name, avatar_url').in('user_id', inviterIds)
      : Promise.resolve({ data: [] }),
  ])

  const groupsById = (groupsResult.data || []).reduce<Record<string, { name: string; target_objective: string }>>((acc, g) => {
    acc[g.id] = g
    return acc
  }, {})
  const invitersById = (invitersResult.data || []).reduce<Record<string, { full_name: string | null; avatar_url: string | null }>>((acc, u) => {
    acc[u.user_id] = u
    return acc
  }, {})

  const invitations = invitationsList.map(inv => ({
    ...inv,
    group: groupsById[inv.group_id] || { name: 'Unknown Group', target_objective: '' },
    inviter: invitersById[inv.invited_by] || { full_name: null, avatar_url: null },
  }))

  if (userGroups.length === 0) {
    return (
      <div className="min-h-screen bg-page">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 sm:py-8">
          <header className="mb-8">
            <h1 className="font-title text-4xl sm:text-6xl tracking-tighter font-extrabold text-ink">
              Accountability
            </h1>
            <p className="text-ink-muted mt-2">Set goals with a few other believers who will pray for you and ask how it is going.</p>
          </header>

          <div className="space-y-2 sm:space-y-4">
            <PendingInvitations invitations={invitations} />

            <section className="rounded-panel bg-accent p-6 text-white sm:p-8">
              <h2 className="text-2xl font-bold tracking-tight">Join a group</h2>
              <p className="mt-1 mb-5 text-lg">Find one whose goal you share and ask to join.</p>
              <Link
                href="/accountability/discover"
                className="inline-flex min-h-11 items-center rounded-control bg-white px-5 font-semibold text-accent hover:bg-accent-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Find a group
              </Link>
            </section>

            <div className="grid gap-2 sm:gap-4 md:grid-cols-2">
              <section className="rounded-panel bg-surface p-6 sm:p-8">
                <h2 className="text-2xl font-bold tracking-tight">Start your own</h2>
                <p className="mt-1 mb-5 text-ink-muted">Name a goal and invite people you trust.</p>
                <Link href="/accountability/create" className={buttonClasses('secondary')}>Start a group</Link>
              </section>
              <section className="rounded-panel bg-surface p-6 sm:p-8">
                <h2 className="text-2xl font-bold tracking-tight">Find one person</h2>
                <p className="mt-1 mb-5 text-ink-muted">Some members are looking for an accountability partner.</p>
                <Link href="/directory" className={buttonClasses('secondary')}>Open the directory</Link>
              </section>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Determine active group from query param, defaulting to first group
  const activeGroup = userGroups.find(g => g.id === selectedGroupId) ?? userGroups[0]

  // Requests for every group this user leads, so none waits unseen behind another group
  const joinRequestsByGroup = userGroups
    .map(group => ({
      group,
      requests: pendingJoinRequests
        .filter(r => r.group_id === group.id)
        .map(r => ({
          ...r,
          requester: requesterProfilesById.get(r.requester_id) ?? { full_name: null, avatar_url: null },
        })),
    }))
    .filter(({ requests }) => requests.length > 0)

  // Fetch members of the active group via junction table
  const { data: memberMemberships } = await supabase
    .from('user_group_memberships')
    .select('user_id')
    .eq('group_id', activeGroup.id)

  const memberIds = (memberMemberships || []).map(m => m.user_id)
  const { data: members } = memberIds.length > 0
    ? await supabase.from('user_profiles').select('user_id, full_name, avatar_url, email').in('user_id', memberIds)
    : { data: [] as { user_id: string; full_name: string | null; avatar_url: string | null; email: string | null }[] }

  // For group creators, fetch users that can be invited and pending invitations
  let inviteCandidates: { user_id: string; full_name: string | null; avatar_url: string | null }[] = []
  let pendingInviteUserIds: string[] = []
  if (activeGroup.created_by === user.id) {
    const [{ data: candidateProfiles }, { data: pendingInvites }] = await Promise.all([
      supabase.from('user_profiles').select('user_id, full_name, avatar_url').order('full_name', { ascending: true }),
      supabase.from('group_invitations').select('invited_user_id').eq('group_id', activeGroup.id).eq('status', 'pending'),
    ])
    inviteCandidates = (candidateProfiles || []).filter(p => !memberIds.includes(p.user_id))
    pendingInviteUserIds = (pendingInvites || []).map(i => i.invited_user_id)
  }

  // Fetch commitments for the active group
  const { data: rawCommitments } = await supabase
    .from('group_commitments')
    .select('*')
    .eq('group_id', activeGroup.id)
    .order('created_at', { ascending: false })

  // Batch-fetch user profiles for commitments
  const commitmentUserIds = [...new Set((rawCommitments || []).map(c => c.user_id))]
  const { data: commitmentProfiles } = commitmentUserIds.length > 0
    ? await supabase.from('user_profiles').select('user_id, full_name, avatar_url').in('user_id', commitmentUserIds)
    : { data: [] as { user_id: string; full_name: string | null; avatar_url: string | null }[] }

  const profilesByUserId = (commitmentProfiles || []).reduce<Record<string, { full_name: string | null; avatar_url: string | null }>>((acc, u) => {
    acc[u.user_id] = u
    return acc
  }, {})

  const commitments = (rawCommitments || []).map(commitment => ({
    ...commitment,
    user: profilesByUserId[commitment.user_id] ?? { full_name: null, avatar_url: null },
  }))

  // Fetch reflections for the active group
  const { data: rawReflections } = await supabase
    .from('debrief_sessions')
    .select('*')
    .eq('group_id', activeGroup.id)
    .order('created_at', { ascending: false })
    .limit(20)

  const reflectionUserIds = [...new Set((rawReflections || []).map(r => r.facilitator_id))]
  const { data: reflectionProfiles } = reflectionUserIds.length > 0
    ? await supabase.from('user_profiles').select('user_id, full_name, avatar_url').in('user_id', reflectionUserIds)
    : { data: [] as { user_id: string; full_name: string | null; avatar_url: string | null }[] }

  const reflectionProfilesById = (reflectionProfiles || []).reduce<Record<string, { full_name: string | null; avatar_url: string | null }>>((acc, u) => {
    acc[u.user_id] = u
    return acc
  }, {})

  const reflections = (rawReflections || []).map(reflection => ({
    ...reflection,
    user: reflectionProfilesById[reflection.facilitator_id] ?? { full_name: null, avatar_url: null },
  }))

  return (
    <div className="min-h-screen bg-page">
      <div className="mx-auto max-w-6xl space-y-2 px-2 pt-2 sm:space-y-4 sm:px-8 sm:pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <nav aria-label="Your groups" className="flex min-w-0 flex-wrap gap-2">
            {userGroups.map(g => (
              <Link
                key={g.id}
                href={`/accountability?group=${g.id}`}
                aria-current={g.id === activeGroup.id ? 'page' : undefined}
                className={`${buttonClasses(g.id === activeGroup.id ? 'primary' : 'secondary')} min-w-0 break-words`}
              >
                {g.name}
              </Link>
            ))}
          </nav>
          <div className="flex flex-wrap">
            <Link href="/accountability/create" className={buttonClasses('quiet')}>Start a group</Link>
            <Link href="/accountability/discover" className={buttonClasses('quiet')}>Find a group</Link>
          </div>
        </div>

        <PendingInvitations invitations={invitations} />
        {joinRequestsByGroup.map(({ group, requests }) => (
          <PendingJoinRequests key={group.id} requests={requests} groupName={group.name} />
        ))}
      </div>

      <AccountabilityHub
        group={activeGroup}
        members={members || []}
        commitments={commitments}
        reflections={reflections}
        currentUserId={user.id}
        inviteCandidates={inviteCandidates}
        pendingInviteUserIds={pendingInviteUserIds}
      />
    </div>
  )
}
