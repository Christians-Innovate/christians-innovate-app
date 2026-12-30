import Avatar from '@/components/Avatar/Avatar'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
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
        <div className="flex items-center gap-3 mb-2">
          <Link href="/accountability" aria-label="Back to accountability" className="text-ink-muted hover:text-ink transition">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="font-title text-5xl sm:text-6xl tracking-tighter font-extrabold text-ink">
            Find a group
          </h1>
        </div>
        <p className="text-ink-muted mb-8">Ask to join a group whose goal you share.</p>

        {(!groups || groups.length === 0) ? (
          <div className="bg-surface rounded-panel p-12 text-center">
            <p className="text-ink-muted">No groups yet. You can start the first one.</p>
            <Link
              href="/accountability/create"
              className="inline-block mt-4 px-4 py-2 bg-accent text-white rounded-control hover:bg-accent-hover font-semibold text-sm"
            >
              Create a Group
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {groups.map(group => {
              const preview = memberPreviewByGroup.get(group.id)
              const memberCount = preview?.member_count ?? 0
              const previewNames: (string | null)[] = preview?.preview_names ?? []
              const previewAvatars: (string | null)[] = preview?.preview_avatars ?? []
              const isMember = memberGroupIds.has(group.id)
              const existingRequest = requestByGroupId.get(group.id)

              return (
                <div key={group.id} className="bg-surface rounded-panel p-5 transition">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h2 className="text-2xl font-bold tracking-tight">{group.name}</h2>
                        {isMember && (
                          <span className="px-2 py-0.5 bg-success-wash text-success text-xs font-medium rounded-full">Member</span>
                        )}
                      </div>
                      <div className="flex items-start gap-1.5 text-lg mb-3">
                        <span className="line-clamp-2">{group.target_objective}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex -space-x-2">
                          {previewAvatars.slice(0, 4).map((avatarUrl, i) => (
                            <span key={i} className="rounded-full border-2 border-white">
                              <Avatar name={previewNames[i] || '?'} src={avatarUrl} size={32} />
                            </span>
                          ))}
                        </div>
                        <span className="text-sm text-ink-muted">
                          {memberCount} {memberCount === 1 ? 'member' : 'members'}
                        </span>
                      </div>
                    </div>

                    <div className="flex-shrink-0">
                      {isMember ? (
                        <Link
                          href={`/accountability?group=${group.id}`}
                          className="inline-block px-4 py-2 bg-accent-wash text-ink rounded-control hover:bg-rule font-medium text-sm transition"
                        >
                          View Group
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

