'use client'

import * as React from 'react'
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isToday,
  addMonths,
  subMonths,
} from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Goal, GoalEntry } from '@/types'

interface CalendarViewProps {
  goals: Goal[]
  entries: GoalEntry[]
  initialMonth?: Date
}

interface DayEntry {
  goal: Goal
  entry: GoalEntry
}

const MAX_VISIBLE_PILLS = 3

export function CalendarView({ goals, entries, initialMonth }: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = React.useState(initialMonth || new Date())

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 })
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 })

  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd })
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  // Create a map of goal IDs to goals for quick lookup
  const goalMap = React.useMemo(() => {
    const map = new Map<string, Goal>()
    goals.forEach((goal) => map.set(goal.id, goal))
    return map
  }, [goals])

  // Group entries by date
  const entriesByDate = React.useMemo(() => {
    const map = new Map<string, DayEntry[]>()
    entries.forEach((entry) => {
      const goal = goalMap.get(entry.goal_id)
      if (!goal) return

      const dateKey = entry.entry_date
      const existing = map.get(dateKey) || []
      existing.push({ goal, entry })
      map.set(dateKey, existing)
    })
    return map
  }, [entries, goalMap])

  const getEntriesForDay = (date: Date): DayEntry[] => {
    const dateKey = format(date, 'yyyy-MM-dd')
    return entriesByDate.get(dateKey) || []
  }

  // Calculate stats for the current month
  const monthStats = React.useMemo(() => {
    let totalCompletions = 0
    const activeDays = new Set<string>()

    entries.forEach((entry) => {
      const entryDate = new Date(entry.entry_date)
      if (isSameMonth(entryDate, currentMonth)) {
        totalCompletions++
        activeDays.add(entry.entry_date)
      }
    })

    return {
      totalCompletions,
      activeDays: activeDays.size,
      uniqueHabits: new Set(entries.filter((e) => {
        const entryDate = new Date(e.entry_date)
        return isSameMonth(entryDate, currentMonth)
      }).map((e) => e.goal_id)).size,
    }
  }, [entries, currentMonth])

  return (
    <div className="space-y-8">
      {/* Month Navigation Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="h-1 w-6 rounded-full bg-foreground" />
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
              Calendar
            </span>
          </div>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight">
            {format(currentMonth, 'MMMM yyyy')}
          </h2>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            className="rounded-full"
          >
            <ChevronLeft className="h-5 w-5" />
            <span className="sr-only">Previous month</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentMonth(new Date())}
            className="h-9 px-4 text-xs font-medium uppercase tracking-wider"
          >
            Today
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            className="rounded-full"
          >
            <ChevronRight className="h-5 w-5" />
            <span className="sr-only">Next month</span>
          </Button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4">
        <StatCard
          label="Completions"
          value={monthStats.totalCompletions}
          subtitle="this month"
        />
        <StatCard
          label="Active Days"
          value={monthStats.activeDays}
          subtitle="tracked"
        />
        <StatCard
          label="Habits"
          value={monthStats.uniqueHabits}
          subtitle="practiced"
        />
      </div>

      {/* Calendar Grid */}
      <div className="relative overflow-hidden rounded-xl border border-border/40 bg-card/30">
        {/* Decorative corner accent */}
        <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rotate-45 bg-gradient-to-br from-primary/5 to-transparent" />

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 border-b border-border/40 bg-muted/20">
          {weekDays.map((day, idx) => (
            <div
              key={day}
              className={cn(
                'py-3 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground',
                idx === 0 && 'text-rose-500/70 dark:text-rose-400/70',
                idx === 6 && 'text-rose-500/70 dark:text-rose-400/70'
              )}
            >
              {day}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7">
          {days.map((day, idx) => {
            const isCurrentMonth = isSameMonth(day, currentMonth)
            const today = isToday(day)
            const dayEntries = getEntriesForDay(day)
            const hasEntries = dayEntries.length > 0
            const extraCount = Math.max(0, dayEntries.length - MAX_VISIBLE_PILLS)

            return (
              <div
                key={idx}
                className={cn(
                  'group relative min-h-[120px] border-b border-r border-border/20 p-2 transition-colors duration-200',
                  !isCurrentMonth && 'bg-muted/5',
                  isCurrentMonth && 'hover:bg-muted/10',
                  idx % 7 === 6 && 'border-r-0',
                  idx >= days.length - 7 && 'border-b-0'
                )}
              >
                {/* Day Number */}
                <div className="mb-2 flex items-start justify-between">
                  <span
                    className={cn(
                      'flex h-7 w-7 items-center justify-center rounded-full text-sm font-medium transition-colors',
                      !isCurrentMonth && 'text-muted-foreground/40',
                      isCurrentMonth && !today && 'text-foreground',
                      today && 'bg-foreground text-background'
                    )}
                  >
                    {format(day, 'd')}
                  </span>

                  {/* Entry count indicator for mobile/compact view */}
                  {hasEntries && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary/10 px-1.5 text-[10px] font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                      {dayEntries.length}
                    </span>
                  )}
                </div>

                {/* Entry Pills */}
                <div className="space-y-1">
                  {dayEntries.slice(0, MAX_VISIBLE_PILLS).map(({ goal, entry }) => (
                    <EntryPill
                      key={entry.id}
                      title={goal.title}
                      color={goal.color}
                      dimmed={!isCurrentMonth}
                    />
                  ))}

                  {/* Overflow indicator */}
                  {extraCount > 0 && (
                    <div className="px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                      +{extraCount} more
                    </div>
                  )}
                </div>

                {/* Today indicator line */}
                {today && (
                  <div className="absolute bottom-0 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-foreground/20" />
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Legend */}
      {goals.length > 0 && (
        <div className="flex flex-wrap gap-4">
          <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Legend
          </span>
          {goals.map((goal) => (
            <div key={goal.id} className="flex items-center gap-2">
              <div
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: goal.color }}
              />
              <span className="text-xs text-muted-foreground">{goal.title}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function EntryPill({
  title,
  color,
  dimmed,
}: {
  title: string
  color: string
  dimmed?: boolean
}) {
  return (
    <div
      className={cn(
        'truncate rounded-md px-2 py-1 text-[11px] font-medium leading-tight transition-opacity',
        dimmed && 'opacity-40'
      )}
      style={{
        backgroundColor: color + '20',
        color: color,
      }}
      title={title}
    >
      {title}
    </div>
  )
}

function StatCard({
  label,
  value,
  subtitle,
}: {
  label: string
  value: number
  subtitle: string
}) {
  return (
    <div className="group relative overflow-hidden rounded-xl border border-border/40 bg-card/50 p-5 transition-all duration-300 hover:border-border/60 hover:shadow-sm">
      {/* Decorative accent */}
      <div className="absolute -right-2 -top-2 h-8 w-8 rotate-45 bg-primary/5 transition-transform duration-300 group-hover:scale-150" />

      <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight text-foreground">
        {value}
      </p>
      <p className="mt-0.5 text-xs text-muted-foreground/70">{subtitle}</p>
    </div>
  )
}
