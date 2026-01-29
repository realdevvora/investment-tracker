import { Metadata } from 'next'
import Link from 'next/link'
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
} from 'date-fns'
import { getGoals } from '@/lib/actions/goals'
import { getAllGoalEntries } from '@/lib/actions/goal-entries'
import { CalendarView } from '@/components/calendar/calendar-view'
import { Calendar } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Calendar | Goal Helper',
  description: 'View your habit completions on a calendar',
}

export default async function CalendarPage() {
  // Get all habit-type goals
  const allGoals = await getGoals()
  const habitGoals = allGoals.filter((goal) => goal.goal_type === 'habit' && goal.status === 'active')

  // Calculate date range for current month plus padding for calendar grid
  const now = new Date()
  const monthStart = startOfMonth(now)
  const monthEnd = endOfMonth(now)
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 })
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 })

  // Fetch entries for the date range
  const entries = await getAllGoalEntries(
    format(calendarStart, 'yyyy-MM-dd'),
    format(calendarEnd, 'yyyy-MM-dd')
  )

  // Filter entries to only include those from habit goals
  const habitGoalIds = new Set(habitGoals.map((g) => g.id))
  const habitEntries = entries.filter((e) => habitGoalIds.has(e.goal_id))

  return (
    <div className="relative">
      {/* Decorative background elements */}
      <div className="pointer-events-none absolute right-0 top-0 h-96 w-96 opacity-[0.015]">
        <svg viewBox="0 0 200 200" fill="currentColor">
          <rect x="20" y="20" width="160" height="160" rx="8" />
          <line x1="20" y1="60" x2="180" y2="60" stroke="currentColor" strokeWidth="4" />
          <rect x="40" y="80" width="24" height="24" rx="4" />
          <rect x="80" y="80" width="24" height="24" rx="4" />
          <rect x="120" y="80" width="24" height="24" rx="4" />
          <rect x="40" y="120" width="24" height="24" rx="4" />
          <rect x="80" y="120" width="24" height="24" rx="4" />
          <rect x="120" y="120" width="24" height="24" rx="4" />
        </svg>
      </div>

      <div className="p-8 lg:p-12">
        {/* Header section */}
        <div className="mb-10 space-y-2">
          <div className="flex items-center gap-2">
            <div className="h-1 w-8 rounded-full bg-foreground" />
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
              Overview
            </span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            Habit Calendar
          </h1>
          <p className="max-w-lg text-muted-foreground">
            Track your daily habits at a glance. See your progress throughout the month and maintain your streaks.
          </p>
        </div>

        {/* Calendar view or empty state */}
        {habitGoals.length > 0 ? (
          <CalendarView
            goals={habitGoals}
            entries={habitEntries}
            initialMonth={now}
          />
        ) : (
          <EmptyState />
        )}
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/60 bg-card/30 py-20">
      {/* Decorative icon container */}
      <div className="relative mb-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-muted/50">
          <Calendar className="h-8 w-8 text-muted-foreground/50" />
        </div>
        {/* Decorative accents */}
        <div className="absolute -right-1 -top-1 h-4 w-4 rounded-full bg-chart-1/20" />
        <div className="absolute -bottom-1 -left-1 h-3 w-3 rounded-full bg-chart-2/20" />
      </div>

      <h3 className="mb-2 text-lg font-semibold text-foreground">
        No habits to track
      </h3>
      <p className="mb-6 max-w-sm text-center text-sm text-muted-foreground">
        Create habit-type goals to see them on your calendar. Habits are recurring goals you complete daily, weekly, or monthly.
      </p>

      <Link
        href="/goals"
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background transition-colors hover:bg-foreground/90"
      >
        Go to Goals
      </Link>
    </div>
  )
}
