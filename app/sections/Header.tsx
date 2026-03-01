'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { FiDownload } from 'react-icons/fi'

interface HeaderProps {
  hasContent: boolean
  onExport: () => void
  platformSummary: {
    linkedin_post_count?: number
    twitter_post_count?: number
    instagram_post_count?: number
    total_posts?: number
  } | null
}

export default function Header({ hasContent, onExport, platformSummary }: HeaderProps) {
  return (
    <header className="w-full border-b border-border bg-card">
      <div className="flex items-center justify-between px-6 py-4 lg:px-8">
        <div>
          <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground leading-tight">
            Social Media Content Generator
          </h1>
          <p className="mt-1 font-sans text-sm text-muted-foreground leading-relaxed">
            Plan a full week of platform-specific content in one click
          </p>
        </div>
        <div className="flex items-center gap-3">
          {hasContent && platformSummary && (
            <div className="hidden md:flex items-center gap-2">
              <Badge variant="secondary" className="font-sans text-xs">
                {platformSummary?.total_posts ?? 0} posts planned
              </Badge>
            </div>
          )}
          {hasContent && (
            <Button variant="outline" size="sm" onClick={onExport} className="font-sans text-sm">
              <FiDownload className="mr-2 h-4 w-4" />
              Export Week
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
