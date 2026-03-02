'use client'

import React, { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { copyToClipboard } from '@/lib/clipboard'
import { callAIAgent } from '@/lib/aiAgent'
import { FiCopy, FiCheck, FiClock, FiChevronDown, FiChevronUp, FiImage, FiSend, FiLoader, FiExternalLink } from 'react-icons/fi'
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

const VISUAL_AGENT_ID = '69a53b18fe21f211258d3fbc'
const POSTER_AGENT_IDS: Record<string, string> = {
  linkedin: '69a53b33fe21f211258d3fbe',
  twitter: '69a53b3463b9aae72fb96add',
  instagram: '69a53b34fe21f211258d3fc0',
}

export default function PostCard({ platform, post }: PostCardProps) {
  const [copied, setCopied] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [hashtagsExpanded, setHashtagsExpanded] = useState(false)

  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null)
  const [isGeneratingImage, setIsGeneratingImage] = useState(false)
  const [imageError, setImageError] = useState<string | null>(null)

  const [isPosting, setIsPosting] = useState(false)
  const [postResult, setPostResult] = useState<{ status: string; message: string; url?: string } | null>(null)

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

  const handleGenerateImage = async () => {
    if (!content) return
    setIsGeneratingImage(true)
    setImageError(null)
    try {
      const message = `Generate a professional social media image for ${platform} about: ${content}. Make it visually compelling and suitable for ${platform} dimensions.`
      const result = await callAIAgent(message, VISUAL_AGENT_ID)
      if (result.success) {
        const files = result?.module_outputs?.artifact_files
        if (Array.isArray(files) && files.length > 0 && files[0]?.file_url) {
          setGeneratedImageUrl(files[0].file_url)
        } else {
          setImageError('No image was generated. Please try again.')
        }
      } else {
        setImageError((result as Record<string, unknown>)?.error as string || 'Failed to generate image.')
      }
    } catch (err) {
      setImageError(err instanceof Error ? err.message : 'Image generation failed.')
    } finally {
      setIsGeneratingImage(false)
    }
  }

  const handlePostToPlatform = async () => {
    if (!content) return
    setIsPosting(true)
    setPostResult(null)
    try {
      const hashtagsText = hashtags.length > 0 ? '\n\n' + hashtags.join(' ') : ''
      const postContent = content + hashtagsText
      let message = ''
      if (platform === 'linkedin') {
        message = `Post this to LinkedIn:\n\n${postContent}`
      } else if (platform === 'twitter') {
        message = `Post this tweet:\n\n${postContent}`
      } else {
        message = `Post this to Instagram with caption:\n\n${postContent}`
      }

      const agentId = POSTER_AGENT_IDS[platform]
      const result = await callAIAgent(message, agentId)

      if (result.success && result.response?.result) {
        const data = result.response.result as Record<string, unknown>
        setPostResult({
          status: (data?.status as string) || 'success',
          message: (data?.message as string) || 'Posted successfully!',
          url: (data?.post_url as string) || (data?.tweet_url as string) || '',
        })
      } else {
        setPostResult({
          status: 'error',
          message: (result as Record<string, unknown>)?.error as string || 'Failed to post. Please try again.',
        })
      }
    } catch (err) {
      setPostResult({
        status: 'error',
        message: err instanceof Error ? err.message : 'Posting failed.',
      })
    } finally {
      setIsPosting(false)
    }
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

      {generatedImageUrl && (
        <div className="pt-2 border-t border-border">
          <p className="text-[10px] font-medium text-muted-foreground mb-1.5 uppercase tracking-wide">Generated Image</p>
          <img
            src={generatedImageUrl}
            alt={`Generated visual for ${platform} post`}
            className="w-full h-auto border border-border object-cover"
          />
        </div>
      )}

      <div className="flex items-center gap-2 pt-2 border-t border-border">
        <button
          onClick={handleGenerateImage}
          disabled={isGeneratingImage || !content}
          className={cn(
            'flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 text-[10px] font-medium border border-border transition-colors',
            isGeneratingImage ? 'bg-muted text-muted-foreground cursor-not-allowed' : 'bg-card text-foreground hover:bg-muted'
          )}
        >
          {isGeneratingImage ? (
            <>
              <FiLoader className="h-3 w-3 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <FiImage className="h-3 w-3" />
              Generate Image
            </>
          )}
        </button>

        <button
          onClick={handlePostToPlatform}
          disabled={isPosting || !content}
          className={cn(
            'flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 text-[10px] font-medium border border-border transition-colors',
            isPosting ? 'bg-muted text-muted-foreground cursor-not-allowed' : 'bg-primary text-primary-foreground hover:opacity-90'
          )}
        >
          {isPosting ? (
            <>
              <FiLoader className="h-3 w-3 animate-spin" />
              Posting...
            </>
          ) : (
            <>
              <FiSend className="h-3 w-3" />
              Post to {config.label}
            </>
          )}
        </button>
      </div>

      {imageError && (
        <div className="px-2 py-1.5 border border-destructive bg-destructive/10 text-destructive text-[10px] font-sans">
          {imageError}
        </div>
      )}

      {postResult && (
        <div className={cn(
          'px-2 py-1.5 border text-[10px] font-sans',
          postResult.status === 'error'
            ? 'border-destructive bg-destructive/10 text-destructive'
            : 'border-green-600/30 bg-green-600/10 text-green-700'
        )}>
          <p>{postResult.message}</p>
          {postResult.url && (
            <a
              href={postResult.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 mt-1 underline hover:no-underline"
            >
              View post <FiExternalLink className="h-2.5 w-2.5" />
            </a>
          )}
        </div>
      )}
    </div>
  )
}
