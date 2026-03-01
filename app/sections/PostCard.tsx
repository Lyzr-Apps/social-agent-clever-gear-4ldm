'use client'

import React, { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { copyToClipboard } from '@/lib/clipboard'
import { FiCopy, FiCheck, FiClock, FiChevronDown, FiChevronUp } from 'react-icons/fi'
import { FaLinkedinIn, FaXTwitter, FaInstagram } from 'react-icons/fa6'

export interface PlatformPost {
  content?: string
  hashtags?: string[]
  posting_time?: string
  hook?: string
  is_thread_suggested?: boolean
  thread_topic?: string
  visual_suggestion?: string
}

interface PostCardProps {
  platform: 'linkedin' | 'twitter' | 'instagram'
  post: PlatformPost
}

const platformConfig = {
  linkedin: {
    label: 'LinkedIn',
    icon: FaLinkedinIn,
    badgeClass: 'bg-[#0077B5] text-white border-[#0077B5]',
  },
  twitter: {
    label: 'Twitter / X',
    icon: FaXTwitter,
    badgeClass: 'bg-foreground text-background border-foreground',
  },
  instagram: {
    label: 'Instagram',
    icon: FaInstagram,
    badgeClass: 'bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#F77737] text-white border-transparent',
  },
}

export default function PostCard({ platform, post }: PostCardProps) {
  const [copied, setCopied] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [hashtagsExpanded, setHashtagsExpanded] = useState(false)

  const config = platformConfig[platform]
  const Icon = config.icon
  const content = post?.content ?? ''
  const hashtags = Array.isArray(post?.hashtags) ? post.hashtags : []
  const postingTime = post?.posting_time ?? ''

  const shouldTruncate = platform === 'linkedin' && content.length > 200
  const displayContent = shouldTruncate && !expanded ? content.slice(0, 200) + '...' : content

  const maxVisibleHashtags = platform === 'instagram' ? 5 : hashtags.length
  const visibleHashtags = hashtagsExpanded ? hashtags : hashtags.slice(0, maxVisibleHashtags)
  const hasMoreHashtags = platform === 'instagram' && hashtags.length > 5

  const handleCopy = async () => {
    const fullText = content + (hashtags.length > 0 ? '\n\n' + hashtags.join(' ') : '')
    await copyToClipboard(fullText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="border border-border bg-card p-3 space-y-2 font-sans">
      <div className="flex items-center justify-between">
        <span className={cn('inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-medium border', config.badgeClass)}>
          <Icon className="h-3 w-3" />
          {config.label}
        </span>
        <button
          onClick={handleCopy}
          className="p-1 text-muted-foreground hover:text-foreground transition-colors"
          title="Copy post"
        >
          {copied ? (
            <FiCheck className="h-3.5 w-3.5 text-green-600" />
          ) : (
            <FiCopy className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {platform === 'linkedin' && post?.hook && (
        <p className="text-xs font-bold text-foreground leading-snug">
          {post.hook}
        </p>
      )}

      <p className="text-xs text-foreground leading-relaxed whitespace-pre-wrap">
        {displayContent}
      </p>

      {shouldTruncate && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-[10px] text-muted-foreground hover:text-foreground font-medium flex items-center gap-0.5"
        >
          {expanded ? (
            <>Show less <FiChevronUp className="h-3 w-3" /></>
          ) : (
            <>Read more <FiChevronDown className="h-3 w-3" /></>
          )}
        </button>
      )}

      {platform === 'twitter' && post?.is_thread_suggested && post?.thread_topic && (
        <div className="border border-border bg-muted/50 px-2 py-1">
          <span className="text-[10px] text-muted-foreground font-medium">
            Thread suggested: {post.thread_topic}
          </span>
        </div>
      )}

      {platform === 'instagram' && post?.visual_suggestion && (
        <p className="text-[10px] text-muted-foreground italic leading-relaxed">
          Visual: {post.visual_suggestion}
        </p>
      )}

      {hashtags.length > 0 && (
        <div className="space-y-1">
          <div className="flex flex-wrap gap-1">
            {visibleHashtags.map((tag, i) => (
              <span
                key={i}
                className="px-1.5 py-0.5 text-[10px] bg-muted text-muted-foreground border border-border"
              >
                {tag}
              </span>
            ))}
          </div>
          {hasMoreHashtags && (
            <button
              onClick={() => setHashtagsExpanded(!hashtagsExpanded)}
              className="text-[10px] text-muted-foreground hover:text-foreground font-medium"
            >
              {hashtagsExpanded ? 'Show fewer' : `Show all ${hashtags.length} hashtags`}
            </button>
          )}
        </div>
      )}

      {postingTime && (
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground pt-1 border-t border-border">
          <FiClock className="h-3 w-3" />
          <span>{postingTime}</span>
        </div>
      )}
    </div>
  )
}
