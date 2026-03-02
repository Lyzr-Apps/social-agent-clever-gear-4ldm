'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { FiSend, FiLoader, FiCalendar } from 'react-icons/fi'

const CONTENT_ANGLE_OPTIONS = [
  'Industry Insights',
  'How-To Tips',
  'Trend Commentary',
  'Case Study Angles',
]

interface InputPanelProps {
  topic: string
  setTopic: (value: string) => void
  contentAngles: string[]
  setContentAngles: (value: string[]) => void
  targetAudience: string
  setTargetAudience: (value: string) => void
  isLoading: boolean
  onGenerate: () => void
  error: string | null
}

export default function InputPanel({
  topic,
  setTopic,
  contentAngles,
  setContentAngles,
  targetAudience,
  setTargetAudience,
  isLoading,
  onGenerate,
  error,
}: InputPanelProps) {
  const toggleAngle = (angle: string) => {
    if (contentAngles.includes(angle)) {
      setContentAngles(contentAngles.filter((a) => a !== angle))
    } else {
      setContentAngles([...contentAngles, angle])
    }
  }

  const isValid = topic.trim().length >= 3

  return (
    <div className="w-full lg:w-[30%] border-r border-border bg-card p-6 overflow-y-auto">
      <Card className="border border-border shadow-none">
        <CardHeader className="pb-4">
          <CardTitle className="font-serif text-lg font-bold tracking-tight flex items-center gap-2">
            <FiCalendar className="h-5 w-5 text-muted-foreground" />
            Content Brief
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="topic" className="font-sans text-sm font-medium">
              Topic / Theme <span className="text-destructive">*</span>
            </Label>
            <Input
              id="topic"
              placeholder="e.g., AI in Healthcare, SaaS Growth Strategies"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="font-sans text-sm"
              disabled={isLoading}
            />
            {topic.length > 0 && topic.length < 3 && (
              <p className="text-xs text-destructive font-sans">
                Topic must be at least 3 characters
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="font-sans text-sm font-medium">
              Content Angle <span className="text-muted-foreground font-normal">(optional)</span>
            </Label>
            <div className="flex flex-wrap gap-2">
              {CONTENT_ANGLE_OPTIONS.map((angle) => {
                const isSelected = contentAngles.includes(angle)
                return (
                  <button
                    key={angle}
                    type="button"
                    onClick={() => toggleAngle(angle)}
                    disabled={isLoading}
                    className={cn(
                      'px-3 py-1.5 text-xs font-sans border transition-colors cursor-pointer',
                      isSelected
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-secondary text-secondary-foreground border-border hover:bg-muted'
                    )}
                  >
                    {angle}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="audience" className="font-sans text-sm font-medium">
              Target Audience <span className="text-muted-foreground font-normal">(optional)</span>
            </Label>
            <Input
              id="audience"
              placeholder="e.g., C-suite executives, startup founders"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              className="font-sans text-sm"
              disabled={isLoading}
            />
          </div>

          <Button
            onClick={onGenerate}
            disabled={!isValid || isLoading}
            className="w-full font-sans text-sm font-medium"
          >
            {isLoading ? (
              <>
                <FiLoader className="mr-2 h-4 w-4 animate-spin" />
                Generating your 7-day content calendar...
              </>
            ) : (
              <>
                <FiSend className="mr-2 h-4 w-4" />
                Generate Content Plan
              </>
            )}
          </Button>

          {error && (
            <div className="p-3 border border-destructive bg-destructive/10 text-destructive text-sm font-sans">
              {error}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="mt-6 border border-border p-4 bg-muted/30">
        <h3 className="font-serif text-sm font-bold tracking-tight mb-2">How it works</h3>
        <ol className="space-y-2 text-xs text-muted-foreground font-sans leading-relaxed">
          <li className="flex gap-2">
            <span className="font-bold text-foreground">1.</span>
            Enter a topic or theme for your content week
          </li>
          <li className="flex gap-2">
            <span className="font-bold text-foreground">2.</span>
            Optionally choose content angles and target audience
          </li>
          <li className="flex gap-2">
            <span className="font-bold text-foreground">3.</span>
            Get tailored posts for LinkedIn, Twitter, and Instagram
          </li>
          <li className="flex gap-2">
            <span className="font-bold text-foreground">4.</span>
            Generate visuals and post directly to each platform
          </li>
        </ol>
      </div>

      <div className="mt-4 border border-border p-4 bg-muted/30">
        <h3 className="font-serif text-xs font-bold tracking-tight mb-2 text-muted-foreground uppercase">Powered by</h3>
        <div className="space-y-1">
          {[
            { name: 'Content Plan Manager', role: 'Orchestration' },
            { name: 'LinkedIn Post Agent', role: 'Professional content' },
            { name: 'Twitter Post Agent', role: 'Concise tweets' },
            { name: 'Instagram Caption Agent', role: 'Visual captions' },
            { name: 'Visual Content Agent', role: 'Image generation' },
            { name: 'LinkedIn Poster', role: 'Direct posting' },
            { name: 'Twitter Poster', role: 'Direct posting' },
            { name: 'Instagram Poster', role: 'Direct posting' },
          ].map((agent) => (
            <div key={agent.name} className="flex items-center justify-between text-xs font-sans">
              <span className="text-foreground">{agent.name}</span>
              <span className="text-muted-foreground">{agent.role}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
