'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import Button from '@/components/Button/Button'
import Post from '@/components/Post/Post'
import TextField from '@/components/TextField/TextField'
import { showToast } from '@/components/toast'

interface Comment {
  id: string
  comment: string
  created_at: string
  user_id: string

  user_name?: string
  avatar_url?: string | null
}

export function CommentSection({ dayId, userId }: { dayId: string; userId: string }) {
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const supabase = createClient()

  async function loadComments() {
    // First get comments
    const { data: commentsData, error: commentsError } = await supabase
      .from('day_comments')
      .select('*')
      .eq('day_id', dayId)
      .order('created_at', { ascending: true })

    if (commentsError || !commentsData) {
      setLoading(false)
      return
    }

    // Get unique user IDs
    const userIds = [...new Set(commentsData.map(c => c.user_id))]

    // Fetch user profiles for these IDs (now includes full_name synced from auth)
    const { data: profilesData } = await supabase
      .from('user_profiles')
      .select('user_id, full_name, avatar_url')
      .in('user_id', userIds)

    // Map profiles to comments
    const profileMap = new Map(profilesData?.map(p => [p.user_id, p]) || [])

    const enrichedComments = commentsData.map(comment => {
      const profile = profileMap.get(comment.user_id)
      return {
        ...comment,
        user_name: profile?.full_name || 'User',
        avatar_url: profile?.avatar_url || null
      }
    })

    setComments(enrichedComments)
    setLoading(false)
  }

  useEffect(() => {
    loadComments()

    // Subscribe to real-time updates
    const channel = supabase
      .channel('day_comments')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'day_comments',
          filter: `day_id=eq.${dayId}`
        },
        () => {
          loadComments()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dayId]) // The client is shared, and loadComments only depends on the day

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!newComment.trim()) return

    setSubmitting(true)

    const { error } = await supabase
      .from('day_comments')
      .insert({
        day_id: dayId,
        user_id: userId,
        comment: newComment.trim()
      })

    if (!error) {
      setNewComment('')
      loadComments()
    } else {
      console.error('Failed to post the comment:', error)
      showToast("Your comment wasn't posted. Please try again.", 'error')
    }

    setSubmitting(false)
  }

  async function handleDelete(commentId: string) {
    if (!confirm('Delete this comment?')) return

    const { error } = await supabase
      .from('day_comments')
      .delete()
      .eq('id', commentId)

    if (!error) {
      loadComments()
    } else {
      console.error('Failed to delete the comment:', error)
      showToast("The comment wasn't deleted. Please try again.", 'error')
    }
  }

  return (
    <section aria-labelledby="discussion-title">
      <h2 id="discussion-title" className="text-3xl font-bold tracking-tight">
        Discussion
      </h2>

      {loading && <p className="py-6 text-ink-muted">Loading comments</p>}
      {!loading && comments.length === 0 && (
        <p className="py-6 text-ink-muted">No comments yet. What stood out to you?</p>
      )}
      {!loading && comments.length > 0 && (
        <div className="divide-y divide-rule">
          {comments.map((comment) => (
            <Post
              key={comment.id}
              author={comment.user_name || 'User'}
              avatarUrl={comment.avatar_url}
              when={new Date(comment.created_at).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
              })}
              actions={
                comment.user_id === userId && (
                  <Button variant="quiet" size="sm" onClick={() => handleDelete(comment.id)}>
                    Delete
                  </Button>
                )
              }
            >
              <p className="whitespace-pre-wrap">{comment.comment}</p>
            </Post>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <TextField
          label="Add a comment"
          name="comment"
          multiline
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          disabled={submitting}
        />
        <Button type="submit" disabled={!newComment.trim()} pendingLabel={submitting && 'Posting'}>
          Post comment
        </Button>
      </form>
    </section>
  )
}
