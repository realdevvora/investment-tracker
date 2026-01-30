'use client'

import { Goal, GoalEntry } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Flame, Repeat, ArrowUpRight, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import Link from 'next/link'

interface StreakWidgetProps {
  goals: Goal[]
  entries: GoalEntry[]
}

interface HabitStreak {
  goal: Goal
  streak: number
}

export function StreakWidget({ goals, entries }: StreakWidgetProps) {
  const habits = goals.filter((g) => g.goal_type === 'habit' && g.status === 'active')

  const calculateStreak = (goalId: string): number => {
    const goalEntries = entries
      .filter((e) => e.goal_id === goalId && e.completed)
      .sort((a, b) => new Date(b.entry_date).getTime() - new Date(a.entry_date).getTime())

    let streak = 0
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    for (const entry of goalEntries) {
      const entryDate = new Date(entry.entry_date)
      entryDate.setHours(0, 0, 0, 0)

      const expectedDate = new Date(today)
      expectedDate.setDate(expectedDate.getDate() - streak)

      if (entryDate.getTime() === expectedDate.getTime()) {
        streak++
      } else {
        break
      }
    }
    return streak
  }

  const habitStreaks: HabitStreak[] = habits
    .map((goal) => ({
      goal,
      streak: calculateStreak(goal.id),
    }))
    .sort((a, b) => b.streak - a.streak)

  const totalStreak = habitStreaks.reduce((sum, h) => sum + h.streak, 0)
  const maxStreak = habitStreaks.length > 0 ? Math.max(...habitStreaks.map((h) => h.streak)) : 0

  const getFlameIntensity = (streak: number): string => {
    if (streak >= 30) return 'text-orange-500'
    if (streak >= 14) return 'text-amber-500'
    if (streak >= 7) return 'text-yellow-500'
    if (streak >= 3) return 'text-yellow-400'
    return 'text-muted-foreground'
  }

  const getFlameSize = (streak: number): string => {
    if (streak >= 30) return 'h-5 w-5'
    if (streak >= 14) return 'h-4.5 w-4.5'
    if (streak >= 7) return 'h-4 w-4'
    return 'h-3.5 w-3.5'
  }

  return (
    <Card className="group relative overflow-hidden border-border/40 bg-card/50 transition-all duration-300 hover:border-border/60 hover:shadow-sm">
      {/* Animated gradient background for streaks */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-orange-500/[0.02] via-transparent to-amber-500/[0.02]" />

      {/* Decorative flame pattern */}
      <div className="pointer-events-none absolute -right-6 -top-6 opacity-[0.04]">
        <Flame className="h-20 w-20" />
      </div>

      <CardHeader className="border-b border-border/40 pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500/10 transition-transform duration-200 group-hover:scale-105">
              <Flame className="h-4 w-4 text-orange-500" />
            </div>
            <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
              Habit Streaks
            </CardTitle>
          </div>
          <Link
            href="/goals"
            className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            View all
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </CardHeader>

      <CardContent className="pt-6">
        {/* Stats header */}
        <div className="mb-6 grid grid-cols-2 gap-4">
          <div className="relative">
            <div className="absolute -left-2 top-0 h-full w-0.5 rounded-full bg-orange-500/30" />
            <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
              Best Streak
            </p>
            <div className="flex items-baseline gap-1">
              <p className="text-2xl font-semibold tracking-tight text-foreground">
                {maxStreak}
              </p>
              <span className="text-xs text-muted-foreground">days</span>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -left-2 top-0 h-full w-0.5 rounded-full bg-amber-500/30" />
            <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
              Total
            </p>
            <div className="flex items-baseline gap-1">
              <p className="text-2xl font-semibold tracking-tight text-foreground">
                {totalStreak}
              </p>
              <span className="text-xs text-muted-foreground">combined</span>
            </div>
          </div>
        </div>

        {/* Habit list with streaks */}
        {habitStreaks.length > 0 ? (
          <div className="space-y-2">
            <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
              Active Habits
            </p>
            {habitStreaks.map((item, index) => (
              <Link
                key={item.goal.id}
                href={`/goals/${item.goal.id}`}
                className="group/item flex items-center justify-between rounded-lg border border-border/30 bg-background/50 p-3 transition-all duration-200 hover:border-border/60 hover:bg-muted/30"
                style={{
                  animationDelay: `${index * 75}ms`,
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
                    style={{ backgroundColor: item.goal.color + '15' }}
                  >
                    <Repeat className="h-3.5 w-3.5" style={{ color: item.goal.color }} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {item.goal.title}
                    </p>
                    <p className="text-[10px] capitalize text-muted-foreground">
                      {item.goal.frequency}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Flame className={cn(getFlameSize(item.streak), getFlameIntensity(item.streak), 'transition-all duration-200')} />
                  <div className="flex items-baseline gap-0.5">
                    <span className={cn(
                      'text-lg font-semibold tracking-tight',
                      item.streak > 0 ? 'text-foreground' : 'text-muted-foreground'
                    )}>
                      {item.streak}
                    </span>
                    <span className="text-[10px] text-muted-foreground">d</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="mb-3 rounded-full bg-muted/50 p-3">
              <Zap className="h-5 w-5 text-muted-foreground/50" />
            </div>
            <p className="text-sm text-muted-foreground">
              No habits to track
            </p>
            <Link
              href="/goals"
              className="mt-2 text-xs text-orange-500 hover:underline"
            >
              Create a habit goal
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
