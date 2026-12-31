'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { requestToJoinGroup, cancelJoinRequest } from '@/app/accountability/actions'
import Button from '@/components/Button/Button'

interface JoinRequestButtonProps {
  groupId: string
  existingRequest: { id: string; status: string } | null
}

export function JoinRequestButton({ groupId, existingRequest }: JoinRequestButtonProps) {
  const router = useRouter()
  const [request, setRequest] = useState(existingRequest)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setRequest(existingRequest)
  }, [existingRequest])

  const handleRequest = async () => {
    setIsLoading(true)
    setError(null)
    const result = await requestToJoinGroup(groupId)
    if (result.error) {
      setError(result.error)
    } else {
      setRequest({ id: result.requestId!, status: 'pending' })
      router.refresh()
    }
    setIsLoading(false)
  }

  const handleCancel = async () => {
    if (!request) return
    setIsLoading(true)
    setError(null)
    const result = await cancelJoinRequest(request.id)
    if (result.error) {
      setError(result.error)
    } else {
      setRequest(null)
      router.refresh()
    }
    setIsLoading(false)
  }

  const isPending = request?.status === 'pending'
  return (
    <div>
      {isPending && <p role="status" className="mb-1 font-semibold">You asked to join</p>}
      <Button
        variant={isPending ? 'secondary' : 'primary'}
        className="w-full sm:w-auto"
        onClick={isPending ? handleCancel : handleRequest}
        pendingLabel={isLoading && (isPending ? 'Cancelling…' : 'Asking…')}
      >
        {isPending ? 'Cancel request' : request?.status === 'rejected' ? 'Ask again' : 'Ask to join'}
      </Button>
      {error && <p role="alert" className="mt-1 text-sm font-medium text-danger">{error}</p>}
    </div>
  )
}
