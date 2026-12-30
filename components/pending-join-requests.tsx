'use client'

import Avatar from '@/components/Avatar/Avatar'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { UserPlus, Check, X, Loader2 } from 'lucide-react'
import { approveJoinRequest, rejectJoinRequest } from '@/app/accountability/actions'

export interface JoinRequest {
  id: string
  requester_id: string
  created_at: string
  message: string | null
  requester: {
    full_name: string | null
    avatar_url: string | null
  }
}

interface PendingJoinRequestsProps {
  requests: JoinRequest[]
  groupName: string
}

export function PendingJoinRequests({ requests: initialRequests, groupName }: PendingJoinRequestsProps) {
  const router = useRouter()
  const [requests, setRequests] = useState(initialRequests)
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [toast, setToast] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  const showToast = (text: string, type: 'success' | 'error') => {
    setToast({ text, type })
    setTimeout(() => setToast(null), 3000)
  }

  const handleApprove = async (requestId: string, name: string) => {
    setLoadingId(requestId)
    const result = await approveJoinRequest(requestId)
    if (result.error) {
      showToast(result.error, 'error')
    } else {
      setRequests(prev => prev.filter(r => r.id !== requestId))
      showToast(`${name} has been added to ${groupName}!`, 'success')
      router.refresh()
    }
    setLoadingId(null)
  }

  const handleReject = async (requestId: string) => {
    setLoadingId(requestId)
    const result = await rejectJoinRequest(requestId)
    if (result.error) {
      showToast(result.error, 'error')
    } else {
      setRequests(prev => prev.filter(r => r.id !== requestId))
      showToast('Request declined', 'success')
    }
    setLoadingId(null)
  }

  if (requests.length === 0) return null

  return (
    <>
      <div className="bg-surface border-danger/40 rounded-panel p-5">
        <h3 className="text-sm font-semibold text-ink mb-3 flex items-center gap-2">
          <UserPlus className="h-4 w-4 text-danger" />
          Join Requests
          <span className="ml-auto px-2 py-0.5 bg-caution-wash text-danger text-xs font-bold rounded-full">{requests.length}</span>
        </h3>
        <div className="space-y-3">
          {requests.map(req => (
            <div key={req.id} className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <Avatar name={req.requester.full_name || '?'} src={req.requester.avatar_url} size={36} />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink truncate">{req.requester.full_name || 'Unknown'}</p>
                  {req.message && <p className="text-sm text-ink-muted">{req.message}</p>}
                </div>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button
                  onClick={() => handleApprove(req.id, req.requester.full_name || 'This person')}
                  disabled={loadingId === req.id}
                  className="flex items-center gap-1 px-3 py-1.5 bg-accent text-white rounded-control text-xs font-semibold hover:bg-accent-hover transition disabled:opacity-50"
                >
                  {loadingId === req.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                  Approve
                </button>
                <button
                  onClick={() => handleReject(req.id)}
                  disabled={loadingId === req.id}
                  className="flex items-center gap-1 px-3 py-1.5 bg-surface border border-rule-strong text-ink rounded-control text-xs font-medium hover:bg-accent-wash transition disabled:opacity-50"
                >
                  <X className="h-3 w-3" />
                  Decline
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-panel shadow-lg text-sm font-medium text-white ${toast.type === 'success' ? 'bg-success' : 'bg-danger'}`}>
          {toast.text}
        </div>
      )}
    </>
  )
}
