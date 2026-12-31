import Avatar from '@/components/Avatar/Avatar'
import { buttonClasses } from '@/components/Button/Button'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { JoinRequestButton } from '@/components/join-request-button'

export default async function DiscoverGroupsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return redirect('/login')

  // All groups
  const { data: groups } = await supabase
    .from('accountability_groups')
    .select('id, name, target_objective, created_by, created_at')
    .order('created_at', { ascending: false })

  const groupIds = (groups || []).map(g => g.id)

  // User's current memberships
  const { data: userMemberships } = await supabase
    .from('user_group_memberships')
    .select('group_id')
    .eq('user_id', user.id)
  const memberGroupIds = new Set((userMemberships || []).map(m => m.group_id))

  // User's pending join requests
  const { data: userRequests } = await supabase
    .from('group_join_requests')
    .select('id, group_id, status')
    .eq('requester_id', user.id)
  const requestByGroupId = new Map((userRequests || []).map(r => [r.group_id, r]))

  // Member counts + avatar previews via SECURITY DEFINER function (privacy-preserving)
  type MemberPreview = {
    group_id: string
    member_count: number
    preview_names: (string | null)[]
    preview_avatars: (string | null)[]
  }
  const { data: memberPreviews } = groupIds.length > 0
    ? await supabase.rpc('get_groups_member_preview', { p_group_ids: groupIds })
    : { data: [] as MemberPreview[] }

  const memberPreviewByGroup = new Map<string, MemberPreview>(
    (memberPreviews as MemberPreview[] || []).map(p => [p.group_id, p])
  )

  return (
    <div className="min-h-screen bg-page">
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 sm:py-8">
        <Link href="/accountability" className={`${buttonClasses('quiet', 'sm')} -ml-3`}>Back to your groups</Link>
        <h1 className="mt-2 mb-2 font-title text-4xl font-extrabold tracking-tighter sm:text-6xl">Find a group</h1>
        <p className="mb-8 text-ink-muted">Ask to join a group whose goal you share.</p>

        {(!groups || groups.length === 0) ? (
          <div className="rounded-panel bg-surface p-6 sm:p-8">
            <p className="mb-4 text-lg">No groups yet. You can start the first one.</p>
            <Link href="/accountability/create" className={buttonClasses()}>Start a group</Link>
          </div>
        ) : (
          <div className="space-y-2 sm:space-y-4">
            {groups.map(group => {
              const preview = memberPreviewByGroup.get(group.id)
              const memberCount = preview?.member_count ?? 0
              const previewNames: (string | null)[] = preview?.preview_names ?? []
              const previewAvatars: (string | null)[] = preview?.preview_avatars ?? []
              const isMember = memberGroupIds.has(group.id)
              const existingRequest = requestByGroupId.get(group.id)

              return (
                <div key={group.id} className="rounded-panel bg-surface p-5 sm:p-8">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h2 className="text-2xl font-bold tracking-tight break-words">{group.name}</h2>
                      <p className="mt-1 mb-3 line-clamp-4 text-lg break-words">{group.target_objective}</p>
                      <div className="flex items-center gap-3">
                        <div className="flex -space-x-2">
                          {previewAvatars.slice(0, 4).map((avatarUrl, i) => (
                            <span key={i} className="rounded-full border-2 border-white">
                              <Avatar name={previewNames[i] || '?'} src={avatarUrl} size={32} />
                            </span>
                          ))}
                        </div>
                        <span className="text-sm text-ink-muted">
                          {memberCount} {memberCount === 1 ? 'member' : 'members'}{isMember && ', including you'}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {isMember ? (
                        <Link
                          href={`/accountability?group=${group.id}`}
                          className={`${buttonClasses('secondary')} w-full sm:w-auto`}
                        >
                          Open group
                        </Link>
                      ) : (
                        <JoinRequestButton
                          groupId={group.id}
                          existingRequest={existingRequest ? { id: existingRequest.id, status: existingRequest.status } : null}
                        />
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

