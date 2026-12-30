'use client'

import { useState, useMemo } from 'react'
import { ResourceCard } from './resource-card'
import { Search } from 'lucide-react'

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
      {/* Search and Sort Controls */}
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Search */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-ink-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search resources"
            aria-label="Search resources"
            className="min-h-11 w-full bg-surface pl-10 pr-4 py-2 border border-rule-strong rounded-control focus-visible:outline-2 focus-visible:outline-accent"
          />
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2">
          <select
            aria-label="Sort by"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'title')}
            className="min-h-11 px-3 border border-rule-strong rounded-control focus-visible:outline-2 focus-visible:outline-accent bg-surface"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="title">Title A-Z</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((category) => {
          const count = categoryCounts[category] || 0
          const isSelected = selectedCategory === category
          
          return (
            <button
              key={category}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedCategory(category)}
              className={`flex min-h-10 items-center gap-1.5 rounded-control px-4 font-semibold ${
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
      <div className="text-sm text-ink-muted">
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
              <p className="text-ink-muted">Try adjusting your search or filters.</p>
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
