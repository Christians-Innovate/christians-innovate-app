'use client'

import Avatar from '@/components/Avatar/Avatar'
import Button, { buttonClasses } from '@/components/Button/Button'
import { useState } from 'react'
import { deleteResource, toggleResourceActive, adminHideResource, adminDeleteResource } from './actions'
import ReactMarkdown from 'react-markdown'

interface Resource {
  id: string
  user_id: string
  title: string
  description: string | null
  file_url: string | null
  external_url: string | null
  category: string
  is_active: boolean
  is_hidden: boolean
  created_at: string
  user_profiles?: {
    full_name: string | null
    avatar_url: string | null
  }
}

interface ResourceCardProps {
  resource: Resource
  currentUserId: string
  isAdmin: boolean
}

export function ResourceCard({ resource, currentUserId, isAdmin }: ResourceCardProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [actionType, setActionType] = useState<string | null>(null)

  const isOwner = resource.user_id === currentUserId
  const isLoading = loadingId === resource.id
  const userName = resource.user_profiles?.full_name || 'Anonymous'


  const handleToggleActive = async () => {
    setLoadingId(resource.id)
    setActionType('toggle')
    await toggleResourceActive(resource.id, resource.is_active)
    setLoadingId(null)
    setActionType(null)
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this resource?')) return

    setLoadingId(resource.id)
    setActionType('delete')
    await deleteResource(resource.id)
    setLoadingId(null)
    setActionType(null)
  }

  const handleAdminHide = async () => {
    setLoadingId(resource.id)
    setActionType('hide')
    await adminHideResource(resource.id, !resource.is_hidden)
    setLoadingId(null)
    setActionType(null)
  }

  const handleAdminDelete = async () => {
    if (!confirm('Are you sure you want to delete this resource as admin?')) return

    setLoadingId(resource.id)
    setActionType('adminDelete')
    await adminDeleteResource(resource.id)
    setLoadingId(null)
    setActionType(null)
  }

  const getResourceUrl = () => {
    return resource.file_url || resource.external_url || '#'
  }

  const isFileResource = !!resource.file_url

  const pending = (action: string, label: string) => isLoading && actionType === action && label

  return (
    <article className="flex flex-col gap-4 rounded-panel bg-surface p-5 sm:p-6">
      <div>
        <p className="text-sm text-ink-muted">{resource.category}</p>
        <h3 className="mt-1 line-clamp-2 text-2xl leading-tight font-bold tracking-tight break-words" title={resource.title}>
          {resource.title}
        </h3>
      </div>

      {(resource.is_hidden || !resource.is_active) && (
        <p className="text-sm font-semibold text-danger">
          {resource.is_hidden ? 'Hidden from members by an admin' : 'Not shown to members'}
        </p>
      )}

      {resource.description && (
        <div className="rich-text line-clamp-3">
          <ReactMarkdown>{resource.description}</ReactMarkdown>
        </div>
      )}

      <div className="flex items-center gap-2 text-sm text-ink-muted">
        <Avatar name={userName} src={resource.user_profiles?.avatar_url} size={36} />
        {userName}, {new Date(resource.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-1">
        <a
          href={getResourceUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className={`${buttonClasses('secondary')} mr-2`}
        >
          {isFileResource ? 'Download' : 'Open link'}
        </a>
        {isOwner && (
          <>
            <Button variant="quiet" size="sm" pendingLabel={pending('toggle', 'Saving')} onClick={handleToggleActive}>
              {resource.is_active ? 'Stop sharing' : 'Share again'}
            </Button>
            <Button variant="quiet" size="sm" pendingLabel={pending('delete', 'Deleting')} onClick={handleDelete}>
              Delete
            </Button>
          </>
        )}
        {isAdmin && !isOwner && (
          <>
            <Button variant="quiet" size="sm" pendingLabel={pending('hide', 'Saving')} onClick={handleAdminHide}>
              {resource.is_hidden ? 'Show to members' : 'Hide from members'}
            </Button>
            <Button variant="quiet" size="sm" pendingLabel={pending('adminDelete', 'Deleting')} onClick={handleAdminDelete}>
              Delete
            </Button>
          </>
        )}
      </div>
    </article>
  )
}
