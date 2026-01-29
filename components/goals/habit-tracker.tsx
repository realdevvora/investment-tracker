'use client'

import * as React from 'react'
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isToday,
  isSameDay,
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek,
  differenceInDays,
} from 'date-fns'
import { ChevronLeft, ChevronRight, Flame, Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { GoalEntry } from '@/types'
import { toggleGoalEntry } from '@/lib/actions/goal-entries'
import { useTransition } from 'react'

interface HabitTrackerProps {
  goalId: string
  entries: GoalEntry[]
  color: string
  frequency?: 'daily' | 'weekly' | 'monthly' | null
}

function calculateStreak(entries: GoalEntry[]): number {
  if (!entries.length) return 0

  const completedDates = entries
    .filter((e) => e.completed)
    .map((e) => new Date(e.entry_date))
    .sort((a, b) => b.getTime() - a.getTime())

  if (!completedDates.length) return 0

  let streak = 0
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Check if the most recent completion is today or yesterday
  const mostRecent = completedDates[0]
  mostRecent.setHours(0, 0, 0, 0)
  const daysDiff = differenceInDays(today, mostRecent)

  if (daysDiff > 1) return 0 // Streak is broken

  // Count consecutive days
  for (let i = 0; i < completedDates.length; i++) {
    const current = completedDates[i]
    current.setHours(0, 0, 0, 0)

    if (i === 0) {
      streak = 1
      continue
    }

    const previous = completedDates[i - 1]
    previous.setHours(0, 0, 0, 0)
    const diff = differenceInDays(previous, current)

    if (diff === 1) {
      streak++
    } else {
      break
    }
  }

  return streak
}

export function HabitTracker({ goalId, entries, color, frequency }: HabitTrackerProps) {
  const [currentMonth, setCurrentMonth] = React.useState(new Date())
  const [isPending, startTransition] = useTransition()
  const [optimisticEntries, setOptimisticEntries] = React.useState(entries)

  React.useEffect(() => {
    setOptimisticEntries(entries)
  }, [entries])

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 })
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 })

  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd })
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  const streak = calculateStreak(optimisticEntries)
  const completedThisMonth = optimisticEntries.filter(
    (e) =>
      e.completed &&
      isSameMonth(new Date(e.entry_date), currentMonth)
  ).length

  const isDateCompleted = (date: Date) => {
    return optimisticEntries.some(
      (e) => e.completed && isSameDay(new Date(e.entry_date), date)
    )
  }

  const handleToggle = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd')
    const existingEntry = optimisticEntries.find(
      (e) => e.entry_date === dateStr
    )

    // Optimistic update
    if (existingEntry) {
      setOptimisticEntries(
        optimisticEntries.map((e) =>
          e.entry_date === dateStr ? { ...e, completed: !e.completed } : e
        )
      )
    } else {
      setOptimisticEntries([
        ...optimisticEntries,
        {
          id: `temp-${dateStr}`,
          goal_id: goalId,
          user_id: '',
          entry_date: dateStr,
          completed: true,
          value: null,
          notes: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ])
    }

    startTransition(async () => {
      try {
        await toggleGoalEntry(goalId, dateStr)
      } catch {
        // Revert optimistic update on error
        setOptimisticEntries(entries)
      }
    })
  }

  return (
    <div className="relative">
      {/* Decorative accent */}
      <div
        className="absolute -left-px top-0 h-full w-1 rounded-l-lg"
        style={{ backgroundColor: color }}
      />

      <div className="rounded-lg border border-border/40 bg-card/50 p-6 pl-5">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="h-1 w-6 rounded-full bg-foreground" />
              <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                Habit Tracker
              </span>
            </div>
            <h3 className="mt-2 text-lg font-semibold tracking-tight">
              {format(currentMonth, 'MMMM yyyy')}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              disabled={isPending}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              disabled={isPending}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Stats row */}
        <div className="mb-6 flex gap-6">
          {/* Streak */}
          <div className="flex items-center gap-3 rounded-lg bg-muted/30 px-4 py-3">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-lg"
              style={{ backgroundColor: color + '20' }}
            >
              <Flame className="h-4 w-4" style={{ color }} />
            </div>
            <div>
              <p className="text-2xl font-semibold tabular-nums tracking-tight">
                {streak}
              </p>
              <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                Day Streak
              </p>
            </div>
          </div>

          {/* Monthly completions */}
          <div className="flex items-center gap-3 rounded-lg bg-muted/30 px-4 py-3">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-lg"
              style={{ backgroundColor: color + '20' }}
            >
              <Check className="h-4 w-4" style={{ color }} />
            </div>
            <div>
              <p className="text-2xl font-semibold tabular-nums tracking-tight">
                {completedThisMonth}
              </p>
              <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                This Month
              </p>
            </div>
          </div>
        </div>

        {/* Calendar grid */}
        <div className="overflow-hidden rounded-lg border border-border/40">
          {/* Weekday headers */}
          <div className="grid grid-cols-7 border-b border-border/40 bg-muted/20">
            {weekDays.map((day) => (
              <div
                key={day}
                className="py-2 text-center text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Days grid */}
          <div className="grid grid-cols-7">
            {days.map((day, idx) => {
              const isCurrentMonth = isSameMonth(day, currentMonth)
              const completed = isDateCompleted(day)
              const today = isToday(day)
              const isFuture = day > new Date()

              return (
                <button
                  key={idx}
                  onClick={() => !isFuture && isCurrentMonth && handleToggle(day)}
                  disabled={isFuture || !isCurrentMonth || isPending}
                  className={cn(
                    'group relative aspect-square border-b border-r border-border/20 p-1 transition-all duration-200',
                    'focus:outline-none focus:ring-2 focus:ring-inset',
                    !isCurrentMonth && 'bg-muted/10 opacity-30',
                    isFuture && isCurrentMonth && 'cursor-not-allowed opacity-50',
                    !isFuture && isCurrentMonth && 'hover:bg-muted/30'
                  )}
                  style={{
                    ['--focus-ring' as string]: color,
                  }}
                >
                  {/* Day number */}
                  <span
                    className={cn(
                      'relative z-10 flex h-full w-full items-center justify-center text-sm transition-colors',
                      today && !completed && 'font-semibold',
                      completed && 'text-white font-medium'
                    )}
                  >
                    {format(day, 'd')}
                  </span>

                  {/* Completion indicator */}
                  {completed && (
                    <div
                      className="absolute inset-1 rounded-md transition-all duration-200"
                      style={{ backgroundColor: color }}
                    />
                  )}

                  {/* Today indicator */}
                  {today && !completed && (
                    <div
                      className="absolute inset-1 rounded-md border-2 opacity-50"
                      style={{ borderColor: color }}
                    />
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Frequency note */}
        {frequency && (
          <p className="mt-4 text-xs text-muted-foreground">
            Track your {frequency} habit by clicking on completed days.
          </p>
        )}
      </div>
    </div>
  )
}
