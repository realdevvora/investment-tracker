'use client'

import { Goal } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Target, CheckCircle2, ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import Link from 'next/link'

interface GoalsSummaryProps {
  goals: Goal[]
}

function getProgress(goal: Goal): number {
  if (goal.goal_type === 'target' && goal.target_value && goal.current_value !== null) {
    return Math.min(100, Math.round((goal.current_value / goal.target_value) * 100))
  }
  return 0
}

export function GoalsSummary({ goals }: GoalsSummaryProps) {
  const activeGoals = goals.filter((g) => g.status === 'active')
  const completedGoals = goals.filter((g) => g.status === 'completed')
  const topActiveGoals = activeGoals.slice(0, 3)

  const completionRate = goals.length > 0
    ? Math.round((completedGoals.length / goals.length) * 100)
    : 0

  return (
    <Card className="group relative overflow-hidden border-border/40 bg-card/50 transition-all duration-300 hover:border-border/60 hover:shadow-sm">
      {/* Decorative geometric pattern */}
      <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 opacity-[0.03]">
        <svg viewBox="0 0 100 100" fill="currentColor">
          <circle cx="20" cy="20" r="18" />
          <circle cx="70" cy="30" r="12" />
          <circle cx="40" cy="70" r="15" />
        </svg>
      </div>

      <CardHeader className="border-b border-border/40 pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chart-1/10 transition-transform duration-200 group-hover:scale-105">
              <Target className="h-4 w-4 text-chart-1" />
            </div>
            <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
              Goals Overview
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
        {/* Stats row with large numbers */}
        <div className="mb-6 grid grid-cols-3 gap-4">
          <div className="relative">
            <div className="absolute -left-2 top-0 h-full w-0.5 rounded-full bg-chart-1/30" />
            <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
              Active
            </p>
            <p className="text-2xl font-semibold tracking-tight text-foreground">
              {activeGoals.length}
            </p>
          </div>
          <div className="relative">
            <div className="absolute -left-2 top-0 h-full w-0.5 rounded-full bg-emerald-500/30" />
            <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
              Completed
            </p>
            <p className="text-2xl font-semibold tracking-tight text-foreground">
              {completedGoals.length}
            </p>
          </div>
          <div className="relative">
            <div className="absolute -left-2 top-0 h-full w-0.5 rounded-full bg-chart-4/30" />
            <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
              Rate
            </p>
            <p className="text-2xl font-semibold tracking-tight text-foreground">
              {completionRate}%
            </p>
          </div>
        </div>

        {/* Top active goals */}
        {topActiveGoals.length > 0 ? (
          <div className="space-y-3">
            <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
              Top Active
            </p>
            {topActiveGoals.map((goal, index) => {
              const progress = getProgress(goal)
              return (
                <Link
                  key={goal.id}
                  href={`/goals/${goal.id}`}
                  className="group/item flex items-center gap-3 rounded-lg border border-border/30 bg-background/50 p-3 transition-all duration-200 hover:border-border/60 hover:bg-muted/30"
                  style={{
                    animationDelay: `${index * 100}ms`,
                  }}
                >
                  <div
                    className="h-8 w-1 rounded-full transition-all duration-200 group-hover/item:h-10"
                    style={{ backgroundColor: goal.color }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {goal.title}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted/50">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${progress}%`,
                            backgroundColor: goal.color,
                          }}
                        />
                      </div>
                      {goal.goal_type === 'target' && (
                        <span className="text-[10px] text-muted-foreground">
                          {progress}%
                        </span>
                      )}
                    </div>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 transition-all duration-200 group-hover/item:opacity-100 group-hover/item:translate-x-0.5 group-hover/item:-translate-y-0.5" />
                </Link>
              )
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="mb-3 rounded-full bg-muted/50 p-3">
              <CheckCircle2 className="h-5 w-5 text-muted-foreground/50" />
            </div>
            <p className="text-sm text-muted-foreground">
              No active goals yet
            </p>
            <Link
              href="/goals"
              className="mt-2 text-xs text-chart-1 hover:underline"
            >
              Create your first goal
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
