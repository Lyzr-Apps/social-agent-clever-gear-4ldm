'use client'

import React from 'react'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FiCalendar } from 'react-icons/fi'
import { FaLinkedinIn, FaXTwitter, FaInstagram } from 'react-icons/fa6'
import PostCard from './PostCard'
import type { PlatformPost } from './PostCard'

type PlatformFilter = 'all' | 'linkedin' | 'twitter' | 'instagram'

interface DayPlan {
  linkedin?: PlatformPost
  twitter?: PlatformPost
  instagram?: PlatformPost
}

interface WeeklyPlan {
  [key: string]: DayPlan | undefined
}

interface ContentCalendarProps {
  weeklyPlan: WeeklyPlan | null
  isLoading: boolean
  activeFilter: PlatformFilter
  setActiveFilter: (filter: PlatformFilter) => void
}

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const
const DAY_LABELS: Record<string, string> = {
  monday: 'Mon',
  tuesday: 'Tue',
  wednesday: 'Wed',
  thursday: 'Thu',
  friday: 'Fri',
  saturday: 'Sat',
  sunday: 'Sun',
}

const PLATFORM_FILTERS: { key: PlatformFilter; label: string; icon?: React.ComponentType<{ className?: string }> }[] = [
  { key: 'all', label: 'All Platforms' },
  { key: 'linkedin', label: 'LinkedIn', icon: FaLinkedinIn },
  { key: 'twitter', label: 'Twitter', icon: FaXTwitter },
  { key: 'instagram', label: 'Instagram', icon: FaInstagram },
]

function SkeletonGrid() {
  return (
    <div className="flex gap-3 min-w-[900px] p-4">
      {DAYS.map((day) => (
        <div key={day} className="flex-1 min-w-[140px] space-y-3">
          <Skeleton className="h-5 w-12" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ))}
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center px-8">
      <div className="border border-border p-4 mb-4">
        <FiCalendar className="h-10 w-10 text-muted-foreground" />
      </div>
      <h3 className="font-serif text-lg font-bold tracking-tight text-foreground mb-2">
        Your content calendar awaits
      </h3>
      <p className="text-sm text-muted-foreground font-sans max-w-md leading-relaxed">
        Enter a topic in the panel on the left and click Generate to create a full week of
        platform-specific social media content for LinkedIn, Twitter, and Instagram.
      </p>
    </div>
  )
}

export default function ContentCalendar({
  weeklyPlan,
  isLoading,
  activeFilter,
  setActiveFilter,
}: ContentCalendarProps) {
  const hasContent = weeklyPlan !== null && Object.keys(weeklyPlan).length > 0

  const platforms: ('linkedin' | 'twitter' | 'instagram')[] =
    activeFilter === 'all' ? ['linkedin', 'twitter', 'instagram'] : [activeFilter]

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-background">
      <div className="border-b border-border px-4 py-3 flex items-center gap-1 overflow-x-auto">
        {PLATFORM_FILTERS.map((filter) => {
          const isActive = activeFilter === filter.key
          const FilterIcon = filter.icon
          return (
            <button
              key={filter.key}
              onClick={() => setActiveFilter(filter.key)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 text-xs font-sans font-medium transition-colors whitespace-nowrap border',
                isActive
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-secondary text-secondary-foreground border-border hover:bg-muted'
              )}
            >
              {FilterIcon && <FilterIcon className="h-3 w-3" />}
              {filter.label}
            </button>
          )
        })}
      </div>

      {isLoading ? (
        <div className="flex-1 overflow-x-auto">
          <SkeletonGrid />
        </div>
      ) : !hasContent ? (
        <EmptyState />
      ) : (
        <div className="flex-1 overflow-auto">
          <div className="flex gap-3 min-w-[900px] p-4">
            {DAYS.map((day) => {
              const dayData = weeklyPlan?.[day]
              return (
                <div key={day} className="flex-1 min-w-[140px] space-y-2">
                  <h4 className="font-serif text-sm font-bold tracking-tight text-foreground uppercase pb-1 border-b border-border">
                    {DAY_LABELS[day]}
                  </h4>
                  {platforms.map((platform) => {
                    const post = dayData?.[platform]
                    if (!post || !post.content) return null
                    return (
                      <PostCard key={`${day}-${platform}`} platform={platform} post={post} />
                    )
                  })}
                  {platforms.every((p) => !dayData?.[p]?.content) && (
                    <div className="border border-dashed border-border p-3 text-center">
                      <p className="text-[10px] text-muted-foreground font-sans">No posts</p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
