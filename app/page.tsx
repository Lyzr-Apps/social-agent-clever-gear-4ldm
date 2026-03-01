'use client'

import React, { useState, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import Header from './sections/Header'
import InputPanel from './sections/InputPanel'
import ContentCalendar from './sections/ContentCalendar'

// --- Types ---

interface PlatformPostLinkedin {
  content?: string
  hashtags?: string[]
  posting_time?: string
  hook?: string
}

interface PlatformPostTwitter {
  content?: string
  hashtags?: string[]
  posting_time?: string
  is_thread_suggested?: boolean
  thread_topic?: string
}

interface PlatformPostInstagram {
  content?: string
  hashtags?: string[]
  posting_time?: string
  visual_suggestion?: string
}

interface DayPlan {
  linkedin?: PlatformPostLinkedin
  twitter?: PlatformPostTwitter
  instagram?: PlatformPostInstagram
}

interface WeeklyPlan {
  [key: string]: DayPlan | undefined
}

interface PlatformSummary {
  linkedin_post_count?: number
  twitter_post_count?: number
  instagram_post_count?: number
  total_posts?: number
}

interface ContentPlanResponse {
  topic?: string
  content_angle?: string
  target_audience?: string
  weekly_plan?: WeeklyPlan
  platform_summary?: PlatformSummary
}

type PlatformFilter = 'all' | 'linkedin' | 'twitter' | 'instagram'

// --- Constants ---

const AGENT_ID = '69a3e0cc76e758ceecd3d4cf'

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const
const DAY_LABELS: Record<string, string> = {
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
  sunday: 'Sunday',
}

// --- Sample Data ---

const SAMPLE_DATA: ContentPlanResponse = {
  topic: 'AI-Powered Productivity Tools',
  content_angle: 'Industry Insights, How-To Tips',
  target_audience: 'Knowledge workers, tech-savvy professionals, startup founders',
  weekly_plan: {
    monday: {
      linkedin: { content: 'The way we work is being fundamentally reshaped by AI.\n\nI spent the last month testing 12 AI productivity tools across different workflows - from email triage to meeting summaries to code review.\n\nHere is what surprised me most: the tools that saved the MOST time were not the flashiest ones. They were the ones that quietly eliminated 3-minute tasks repeated 40 times a day.\n\nThat is 2 hours reclaimed. Every. Single. Day.\n\nThe future of productivity is not about doing more. It is about removing friction from what you already do.', hashtags: ['#AI', '#Productivity', '#FutureOfWork', '#Leadership'], posting_time: '8:30 AM EST', hook: 'The way we work is being fundamentally reshaped by AI.' },
      twitter: { content: 'Hot take: The best AI productivity tool is not ChatGPT.\n\nIt is the one that automates your most annoying 3-minute task.\n\nRepeat that task 40x/day = 2 hours saved.\n\nStop chasing shiny tools. Start eliminating friction.', hashtags: ['#AI', '#Productivity'], posting_time: '12:00 PM EST', is_thread_suggested: true, thread_topic: '12 AI tools that actually saved me time this month' },
      instagram: { content: 'Stop working harder. Start working smarter with AI.\n\nWe tested 12 AI productivity tools and the results were mind-blowing. The biggest time-saver? A simple tool that eliminated repetitive 3-minute tasks.\n\n2 hours saved. Every single day.\n\nSwipe to see our top 5 picks and how to set them up.', hashtags: ['#AIProductivity', '#WorkSmarter', '#TechTools', '#StartupLife', '#ProductivityHacks', '#AITools', '#FutureOfWork', '#Automation'], posting_time: '6:00 PM EST', visual_suggestion: 'Carousel post with tool logos, time-saved stats, and before/after workflow diagrams on a light background' },
    },
    tuesday: {
      linkedin: { content: 'Most people use AI tools wrong.\n\nThey try to replace entire workflows instead of augmenting specific bottlenecks.\n\nHere is my 3-step framework:\n\n1. Audit: Track every task under 5 minutes for one week\n2. Identify: Find the ones you repeat most frequently\n3. Automate: Match each with a purpose-built AI tool\n\nThe compound effect is staggering.', hashtags: ['#AI', '#WorkflowAutomation', '#Productivity'], posting_time: '9:00 AM EST', hook: 'Most people use AI tools wrong.' },
      twitter: { content: 'My 3-step AI integration framework:\n\n1. Audit tasks under 5 min\n2. Find the most repeated ones\n3. Automate with purpose-built AI\n\nSimple? Yes. Effective? Ridiculously.', hashtags: ['#AI', '#Automation', '#ProductivityTips'], posting_time: '11:30 AM EST', is_thread_suggested: false, thread_topic: '' },
      instagram: { content: 'The secret to AI productivity? Do NOT try to replace everything at once.\n\nStart small. Find your most repeated task. Automate just that one thing.\n\nSave this post for when you are ready to start your AI journey.', hashtags: ['#AITips', '#ProductivityHack', '#WorkSmarter', '#TechLife', '#AutomationTools', '#AIForBusiness'], posting_time: '5:30 PM EST', visual_suggestion: 'Infographic showing the 3-step framework with icons for Audit, Identify, and Automate' },
    },
    wednesday: {
      linkedin: { content: 'AI meeting summaries changed my life.\n\nBefore: 45 minutes writing follow-up notes after every meeting.\nAfter: 30 seconds reviewing an AI-generated summary.\n\nThe key insight? AI captures context that humans miss during live conversations.\n\nThat is not just productivity. That is reliability.', hashtags: ['#MeetingProductivity', '#AI', '#WorkplaceEfficiency'], posting_time: '8:00 AM EST', hook: 'AI meeting summaries changed my life.' },
      twitter: { content: 'Before AI meeting summaries: 45 min writing notes\nAfter: 30 seconds reviewing\n\nBut the real win? Catching action items I would have missed.\n\nAI is not just faster. It is more reliable.', hashtags: ['#AI', '#Meetings', '#Productivity'], posting_time: '1:00 PM EST', is_thread_suggested: false, thread_topic: '' },
      instagram: { content: 'From 45 minutes to 30 seconds.\n\nThat is how much time AI meeting summaries saved me PER MEETING.\n\nDrop a comment if you want our recommended tool list.', hashtags: ['#MeetingHacks', '#AIProductivity', '#TimeSaver', '#WorkLife', '#TechTools', '#BusinessTips', '#AIAutomation'], posting_time: '7:00 PM EST', visual_suggestion: 'Split-screen comparison: messy handwritten notes vs clean AI summary' },
    },
    thursday: {
      linkedin: { content: 'I asked 50 founders: What is the ONE AI tool you cannot live without?\n\nThe answers:\n\n- 38% said AI writing assistants\n- 26% said AI scheduling tools\n- 22% said AI research tools\n- 14% said AI code assistants\n\nFix communication friction first. Everything else follows.', hashtags: ['#StartupFounders', '#AI', '#Productivity', '#Survey'], posting_time: '9:30 AM EST', hook: 'I asked 50 founders their ONE must-have AI tool.' },
      twitter: { content: 'Asked 50 founders their #1 AI tool:\n\n38% Writing assistants\n26% Calendar/scheduling\n22% Research tools\n14% Code assistants\n\nTakeaway: Fix communication friction first.', hashtags: ['#Founders', '#AI', '#StartupLife'], posting_time: '12:30 PM EST', is_thread_suggested: true, thread_topic: 'Detailed breakdown with specific tool recommendations' },
      instagram: { content: 'We surveyed 50 founders about their must-have AI tool.\n\nCommunication tools dominate.\n\nSwipe to see the full breakdown and our top picks for each category.', hashtags: ['#FounderLife', '#AITools', '#StartupTips', '#ProductivityTools', '#TechCommunity', '#WorkSmarter', '#AIForFounders'], posting_time: '6:30 PM EST', visual_suggestion: 'Carousel with pie chart slides for each category and tool screenshots' },
    },
    friday: {
      linkedin: { content: 'Friday reflection: This week I saved approximately 11 hours using AI tools.\n\nBreakdown:\n- Email triage: 4 hours\n- Meeting notes: 3 hours\n- Research: 2.5 hours\n- Code review: 1.5 hours\n\n11 hours went into deep work, strategic thinking, and team conversations.\n\nAI did not make me busier. It made me more intentional.', hashtags: ['#FridayReflection', '#AI', '#DeepWork', '#Productivity'], posting_time: '10:00 AM EST', hook: 'This week I saved 11 hours using AI tools.' },
      twitter: { content: 'Weekly AI time savings:\n\nEmail: 4 hrs\nMeetings: 3 hrs\nResearch: 2.5 hrs\nCode review: 1.5 hrs\n\nTotal: 11 hours = 1.5 extra workdays\n\nAI does not make you busier. It makes you intentional.', hashtags: ['#AI', '#TimeManagement', '#FridayMotivation'], posting_time: '11:00 AM EST', is_thread_suggested: false, thread_topic: '' },
      instagram: { content: '11 hours saved this week with AI.\n\nThat is almost 1.5 extra workdays.\n\nAI is not about doing more. It is about doing what matters.\n\nDouble-tap if you are ready to reclaim your time.', hashtags: ['#FridayVibes', '#AILife', '#ProductivityWins', '#TimeManagement', '#WorkLifeBalance', '#DeepWork', '#AIProductivity'], posting_time: '5:00 PM EST', visual_suggestion: 'Infographic with large "11 HOURS" text and breakdown bar chart' },
    },
    saturday: {
      linkedin: { content: 'Weekend read: The philosophical case for AI productivity tools.\n\nEvery hour saved from repetitive work is an hour returned to human creativity, connection, and rest.\n\nThe best AI tools do not make us more machine-like. They make us more human.', hashtags: ['#WeekendThoughts', '#AI', '#Philosophy', '#HumanFirst'], posting_time: '10:00 AM EST', hook: 'The philosophical case for AI productivity tools.' },
      twitter: { content: 'Weekend thought:\n\nEvery hour AI saves from repetitive work = an hour returned to creativity, connection, and rest.\n\nThe best AI tools make us more human.', hashtags: ['#WeekendWisdom', '#AI', '#HumanFirst'], posting_time: '10:00 AM EST', is_thread_suggested: false, thread_topic: '' },
      instagram: { content: 'A weekend reminder:\n\nAI is not about becoming a machine. It is about becoming more human.\n\nWhat will you do with YOUR extra hours this weekend?', hashtags: ['#WeekendVibes', '#AIThoughts', '#HumanFirst', '#MindfulTech', '#WorkLifeBalance', '#Creativity'], posting_time: '11:00 AM EST', visual_suggestion: 'A person relaxing with a book in a sunlit room, laptop closed beside them' },
    },
    sunday: {
      linkedin: { content: 'Your AI productivity playbook for next week:\n\n1. Pick ONE repetitive task to automate\n2. Test 2-3 tools for that specific use case\n3. Commit to using the winner for 5 full days\n4. Measure time saved vs. time invested in setup\n5. Share your results\n\nSmall experiments. Consistent execution. Compound results.', hashtags: ['#MondayMotivation', '#AI', '#ProductivityPlaybook'], posting_time: '7:00 PM EST', hook: 'Your AI productivity playbook for next week.' },
      twitter: { content: 'Your AI playbook for next week:\n\n1. Pick ONE task to automate\n2. Test 2-3 tools\n3. Use the winner for 5 days\n4. Measure results\n5. Share what worked\n\nSmall experiments > Big overhauls', hashtags: ['#SundayPlanning', '#AI', '#Productivity'], posting_time: '6:00 PM EST', is_thread_suggested: false, thread_topic: '' },
      instagram: { content: 'Your AI productivity playbook for the week ahead.\n\nOne task. One tool. Five days. Real results.\n\nSave this post and come back next Sunday to share your wins.', hashtags: ['#SundayReset', '#WeekPlanning', '#AIProductivity', '#GoodHabits', '#ProductivityTips', '#TechLife', '#AITools'], posting_time: '5:00 PM EST', visual_suggestion: 'Checklist-style graphic with numbered list and checkboxes on minimal background' },
    },
  },
  platform_summary: {
    linkedin_post_count: 7,
    twitter_post_count: 7,
    instagram_post_count: 7,
    total_posts: 21,
  },
}

// --- ErrorBoundary ---

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Export Helper ---

function generateExportMarkdown(data: ContentPlanResponse): string {
  const lines: string[] = []
  lines.push(`# Weekly Content Plan: ${data?.topic ?? 'Untitled'}`)
  lines.push(``)
  lines.push(`**Content Angle:** ${data?.content_angle ?? 'General'}`)
  lines.push(`**Target Audience:** ${data?.target_audience ?? 'General'}`)
  lines.push(``)

  const wp = data?.weekly_plan ?? {}

  DAYS.forEach((day) => {
    lines.push(`## ${DAY_LABELS[day]}`)
    lines.push(``)
    const dayData = wp[day]
    if (!dayData) {
      lines.push('No content planned.')
      lines.push('')
      return
    }
    const platforms = ['linkedin', 'twitter', 'instagram'] as const
    const platformLabels = { linkedin: 'LinkedIn', twitter: 'Twitter / X', instagram: 'Instagram' }
    platforms.forEach((p) => {
      const post = dayData[p]
      if (post?.content) {
        lines.push(`### ${platformLabels[p]}`)
        lines.push(``)
        lines.push(post.content)
        lines.push(``)
        const hashtags = Array.isArray(post?.hashtags) ? post.hashtags : []
        if (hashtags.length > 0) {
          lines.push(`**Hashtags:** ${hashtags.join(' ')}`)
        }
        if (post.posting_time) {
          lines.push(`**Posting Time:** ${post.posting_time}`)
        }
        lines.push(``)
      }
    })
  })

  return lines.join('\n')
}

function downloadMarkdown(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/markdown' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

// --- Page Component ---

export default function Page() {
  const [topic, setTopic] = useState('')
  const [contentAngles, setContentAngles] = useState<string[]>([])
  const [targetAudience, setTargetAudience] = useState('')
  const [weeklyPlan, setWeeklyPlan] = useState<WeeklyPlan | null>(null)
  const [platformSummary, setPlatformSummary] = useState<PlatformSummary | null>(null)
  const [responseData, setResponseData] = useState<ContentPlanResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeFilter, setActiveFilter] = useState<PlatformFilter>('all')
  const [useSample, setUseSample] = useState(false)

  const displayPlan = useSample ? (SAMPLE_DATA.weekly_plan ?? null) : weeklyPlan
  const displaySummary = useSample ? (SAMPLE_DATA.platform_summary ?? null) : platformSummary
  const displayResponse = useSample ? SAMPLE_DATA : responseData
  const hasContent = displayPlan !== null && Object.keys(displayPlan).length > 0

  const handleGenerate = useCallback(async () => {
    if (topic.trim().length < 3) return

    setIsLoading(true)
    setError(null)
    setWeeklyPlan(null)
    setPlatformSummary(null)
    setResponseData(null)

    try {
      const anglesText = contentAngles.length > 0 ? contentAngles.join(', ') : 'General'
      const audienceText = targetAudience.trim() || 'General professional audience'
      const message = `Generate a 7-day social media content plan for the topic: ${topic.trim()}. Content angles: ${anglesText}. Target audience: ${audienceText}.`

      const result = await callAIAgent(message, AGENT_ID)

      if (result.success && result.response?.result) {
        const data = result.response.result as ContentPlanResponse

        const wp = data?.weekly_plan ?? (data as Record<string, unknown>)?.['weeklyPlan'] ?? null
        const ps = data?.platform_summary ?? (data as Record<string, unknown>)?.['platformSummary'] ?? null

        if (wp && typeof wp === 'object') {
          setWeeklyPlan(wp as WeeklyPlan)
        } else {
          setWeeklyPlan(null)
        }

        if (ps && typeof ps === 'object') {
          setPlatformSummary(ps as PlatformSummary)
        }

        setResponseData(data)

        if (!wp) {
          setError('Response received but no weekly plan data was found. Please try again.')
        }
      } else {
        setError('Failed to generate content plan. Please try again.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setIsLoading(false)
    }
  }, [topic, contentAngles, targetAudience])

  const handleExport = useCallback(() => {
    if (!displayResponse) return
    const md = generateExportMarkdown(displayResponse)
    const safeTopic = (displayResponse?.topic ?? 'content-plan').replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()
    downloadMarkdown(md, `${safeTopic}-weekly-plan.md`)
  }, [displayResponse])

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <Header
          hasContent={hasContent}
          onExport={handleExport}
          platformSummary={displaySummary}
        />

        <div className="absolute top-4 right-4 z-10 flex items-center gap-2 lg:top-5 lg:right-[180px]">
          <Label htmlFor="sample-toggle" className="text-xs font-sans text-muted-foreground cursor-pointer">
            Sample Data
          </Label>
          <Switch
            id="sample-toggle"
            checked={useSample}
            onCheckedChange={setUseSample}
          />
        </div>

        <div className="flex flex-1 flex-col lg:flex-row overflow-hidden">
          <InputPanel
            topic={useSample ? 'AI-Powered Productivity Tools' : topic}
            setTopic={setTopic}
            contentAngles={useSample ? ['Industry Insights', 'How-To Tips'] : contentAngles}
            setContentAngles={setContentAngles}
            targetAudience={useSample ? 'Knowledge workers, tech-savvy professionals' : targetAudience}
            setTargetAudience={setTargetAudience}
            isLoading={isLoading}
            onGenerate={handleGenerate}
            error={error}
          />

          <ContentCalendar
            weeklyPlan={displayPlan}
            isLoading={isLoading}
            activeFilter={activeFilter}
            setActiveFilter={setActiveFilter}
          />
        </div>
      </div>
    </ErrorBoundary>
  )
}
