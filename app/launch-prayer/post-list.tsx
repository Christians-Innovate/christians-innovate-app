'use client'

import { useState } from 'react'
import { togglePostActive, deletePost, adminHidePost, adminDeletePost } from './actions'
import Button from '@/components/Button/Button'
import Post from '@/components/Post/Post'

interface CommunityPost {
  id: string
  user_id: string
  type: 'launch' | 'prayer' | 'win'
  title: string
  content: string
  is_active: boolean
  is_hidden: boolean
  created_at: string
  user_profiles?: {
    full_name: string | null
    avatar_url: string | null
  }
}

const KIND = { launch: 'Launch', prayer: 'Prayer request', win: 'Win' }

interface PostListProps {
  posts: CommunityPost[]
  currentUserId: string
  isAdmin: boolean
}

export function PostList({ posts, currentUserId, isAdmin }: PostListProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [actionType, setActionType] = useState<string | null>(null)

  const handleToggleActive = async (postId: string, currentStatus: boolean) => {
    setLoadingId(postId)
    setActionType('toggle')
    await togglePostActive(postId, currentStatus)
    setLoadingId(null)
    setActionType(null)
  }

  const handleDelete = async (postId: string) => {
    if (!confirm('Are you sure you want to delete this post?')) return

    setLoadingId(postId)
    setActionType('delete')
    await deletePost(postId)
    setLoadingId(null)
    setActionType(null)
  }

  const handleAdminHide = async (postId: string, shouldHide: boolean) => {
    setLoadingId(postId)
    setActionType('hide')
    await adminHidePost(postId, shouldHide)
    setLoadingId(null)
    setActionType(null)
  }

  const handleAdminDelete = async (postId: string) => {
    if (!confirm('Are you sure you want to delete this post as admin?')) return

    setLoadingId(postId)
    setActionType('adminDelete')
    await adminDeletePost(postId)
    setLoadingId(null)
    setActionType(null)
  }

  if (posts.length === 0) {
    return <p className="rounded-panel bg-surface p-8 text-lg">No posts yet. Share the first one.</p>
  }

  return (
    <div className="divide-y divide-rule rounded-panel bg-surface px-5 sm:px-8">
      {posts.map((post) => {
        const isOwner = post.user_id === currentUserId
        const pending = (action: string, label: string) => loadingId === post.id && actionType === action && label
        const state = [!post.is_active && 'no longer active', post.is_hidden && 'hidden by an admin'].filter(Boolean)

        return (
          <Post
            key={post.id}
            author={post.user_profiles?.full_name || 'Anonymous'}
            avatarUrl={post.user_profiles?.avatar_url}
            kind={KIND[post.type] ?? 'Post'}
            when={new Date(post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            actions={
              isOwner ? (
                <>
                  <Button
                    variant="quiet"
                    size="sm"
                    pendingLabel={pending('toggle', 'Saving')}
                    onClick={() => handleToggleActive(post.id, post.is_active)}
                  >
                    {post.is_active ? 'Mark as finished' : 'Make active again'}
                  </Button>
                  <Button variant="quiet" size="sm" pendingLabel={pending('delete', 'Deleting')} onClick={() => handleDelete(post.id)}>
                    Delete
                  </Button>
                </>
              ) : isAdmin ? (
                <>
                  <Button
                    variant="quiet"
                    size="sm"
                    pendingLabel={pending('hide', 'Saving')}
                    onClick={() => handleAdminHide(post.id, !post.is_hidden)}
                  >
                    {post.is_hidden ? 'Show to members' : 'Hide from members'}
                  </Button>
                  <Button
                    variant="quiet"
                    size="sm"
                    pendingLabel={pending('adminDelete', 'Deleting')}
                    onClick={() => handleAdminDelete(post.id)}
                  >
                    Delete
                  </Button>
                </>
              ) : null
            }
          >
            <h3 className="text-xl leading-snug font-bold">{post.title}</h3>
            <p className="mt-1 text-lg whitespace-pre-wrap">{post.content}</p>
            {state.length > 0 && <p className="mt-2 text-sm font-semibold text-danger">This post is {state.join(' and ')}.</p>}
          </Post>
        )
      })}
    </div>
  )
}
