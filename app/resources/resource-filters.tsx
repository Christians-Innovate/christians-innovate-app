'use client'

import { useState, useMemo } from 'react'
import { ResourceCard } from './resource-card'
import SelectField from '@/components/SelectField/SelectField'
import TextField from '@/components/TextField/TextField'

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

interface ResourceFiltersProps {
  resources: Resource[]
  currentUserId: string
  isAdmin: boolean
}

const CATEGORIES = [
  'All',
  'Tools',
  'Documents',
  'Templates',
  'Guides',
  'Books',
  'Videos',
  'Podcasts',
  'Other'
]

export function ResourceFilters({ resources, currentUserId, isAdmin }: ResourceFiltersProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'title'>('newest')

  const filteredResources = useMemo(() => {
    let filtered = [...resources]

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (r) =>
          r.title.toLowerCase().includes(query) ||
          r.description?.toLowerCase().includes(query) ||
          r.user_profiles?.full_name?.toLowerCase().includes(query)
      )
    }

    // Filter by category
    if (selectedCategory !== 'All') {
      filtered = filtered.filter((r) => r.category === selectedCategory)
    }

    // Sort
    switch (sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        break
      case 'oldest':
        filtered.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
        break
      case 'title':
        filtered.sort((a, b) => a.title.localeCompare(b.title))
        break
    }

    return filtered
  }, [resources, searchQuery, selectedCategory, sortBy])

  // Get category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: resources.length }
    resources.forEach((r) => {
      counts[r.category] = (counts[r.category] || 0) + 1
    })
    return counts
  }, [resources])

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <TextField
          label="Search resources"
          labelHidden
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search resources"
        />
        <SelectField
          label="Sort by"
          labelHidden
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'title')}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="title">Title, A to Z</option>
        </SelectField>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.filter((category) => category === 'All' || categoryCounts[category]).map((category) => {
          const count = categoryCounts[category] || 0
          const isSelected = selectedCategory === category
          
          return (
            <button
              key={category}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedCategory(category)}
              className={`flex min-h-11 items-center gap-1.5 rounded-control px-4 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                isSelected
                  ? 'bg-accent text-white'
                  : 'bg-surface text-ink-muted hover:text-ink'
              }`}
            >
              {category}
              {count > 0 && (
                <span className={`text-xs ${isSelected ? 'text-white' : 'text-ink-muted'}`}>
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Results Count */}
      <div role="status" className="text-ink-muted">
        Showing {filteredResources.length} of {resources.length} resources
      </div>

      {/* Resource Grid */}
      {filteredResources.length === 0 ? (
        <div className="rounded-panel bg-surface p-8">
          {resources.length === 0 ? (
            <>
              <h3 className="text-lg font-semibold text-ink mb-2">No resources yet</h3>
              <p className="text-ink-muted mb-4">Share the first one: a template, a book, or a tool that helped you.</p>
            </>
          ) : (
            <>
              <h3 className="text-lg font-semibold text-ink mb-2">No matching resources</h3>
              <p className="text-ink-muted">Try another word or category.</p>
            </>
          )}
        </div>
      ) : (
        <div className="grid gap-2 sm:gap-4 md:grid-cols-2">
          {filteredResources.map((resource) => (
            <ResourceCard
              key={resource.id}
              resource={resource}
              currentUserId={currentUserId}
              isAdmin={isAdmin}
            />
          ))}
        </div>
      )}
    </div>
  )
}
