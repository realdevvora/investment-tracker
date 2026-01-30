'use client'

import { Goal, GoalEntry } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Activity, CheckCircle2, ArrowUpRight, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { formatDistanceToNow, format, isToday, isYesterday } from 'date-fns'

interface RecentActivityProps {
  goals: Goal[]
  entries: GoalEntry[]
}

interface ActivityItem {
  entry: GoalEntry
  goal: Goal
}

function formatActivityDate(dateStr: string): string {
  const date = new Date(dateStr)
  if (isToday(date)) return 'Today'
  if (isYesterday(date)) return 'Yesterday'
  return format(date, 'MMM d')
}

function formatActivityTime(dateStr: string): string {
  return formatDistanceToNow(new Date(dateStr), { addSuffix: true })
}

export function RecentActivity({ goals, entries }: RecentActivityProps) {
  // Get completed entries with their associated goals
  const activityItems: ActivityItem[] = entries
    .filter((entry) => entry.completed)
    .map((entry) => ({
      entry,
      goal: goals.find((g) => g.id === entry.goal_id)!,
    }))
    .filter((item) => item.goal) // Filter out any orphaned entries
    .sort((a, b) => new Date(b.entry.entry_date).getTime() - new Date(a.entry.entry_date).getTime())
    .slice(0, 5)

  // Group by date for visual separation
  const groupedByDate = activityItems.reduce<Record<string, ActivityItem[]>>((acc, item) => {
    const dateKey = formatActivityDate(item.entry.entry_date)
    if (!acc[dateKey]) {
      acc[dateKey] = []
    }
    acc[dateKey].push(item)
    return acc
  }, {})

  return (
    <Card className="group relative overflow-hidden border-border/40 bg-card/50 transition-all duration-300 hover:border-border/60 hover:shadow-sm">
      {/* Decorative timeline pattern */}
      <div className="pointer-events-none absolute -right-12 top-0 h-full w-24 opacity-[0.02]">
        <div className="h-full w-full" style={{
          background: 'repeating-linear-gradient(0deg, currentColor 0px, currentColor 1px, transparent 1px, transparent 40px)'
        }} />
      </div>

      <CardHeader className="border-b border-border/40 pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chart-3/10 transition-transform duration-200 group-hover:scale-105">
              <Activity className="h-4 w-4 text-chart-3" />
            </div>
            <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
              Recent Activity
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
        {activityItems.length > 0 ? (
          <div className="space-y-6">
            {Object.entries(groupedByDate).map(([dateLabel, items], groupIndex) => (
              <div key={dateLabel} className="relative">
                {/* Date header */}
                <div className="mb-3 flex items-center gap-2">
                  <div className="h-px flex-1 bg-border/40" />
                  <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                    {dateLabel}
                  </span>
                  <div className="h-px flex-1 bg-border/40" />
                </div>

                {/* Activity items for this date */}
                <div className="relative space-y-2 pl-4">
                  {/* Vertical timeline line */}
                  <div className="absolute left-[7px] top-0 h-full w-px bg-gradient-to-b from-chart-3/30 via-chart-3/10 to-transparent" />

                  {items.map((item, index) => (
                    <Link
                      key={item.entry.id}
                      href={`/goals/${item.goal.id}`}
                      className="group/item relative flex items-start gap-4 rounded-lg border border-border/30 bg-background/50 p-3 transition-all duration-200 hover:border-border/60 hover:bg-muted/30"
                      style={{
                        animationDelay: `${(groupIndex * items.length + index) * 50}ms`,
                      }}
                    >
                      {/* Timeline dot */}
                      <div className="absolute -left-[13px] top-4 flex h-3 w-3 items-center justify-center">
                        <div
                          className="h-2 w-2 rounded-full ring-2 ring-background"
                          style={{ backgroundColor: item.goal.color }}
                        />
                      </div>

                      {/* Check icon */}
                      <div
                        className={cn(
                          'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-transform duration-200 group-hover/item:scale-105'
                        )}
                        style={{ backgroundColor: item.goal.color + '15' }}
                      >
                        <CheckCircle2 className="h-4 w-4" style={{ color: item.goal.color }} />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-foreground">
                              {item.goal.title}
                            </p>
                            {item.entry.notes && (
                              <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                                {item.entry.notes}
                              </p>
                            )}
                            {item.entry.value !== null && item.goal.unit && (
                              <p className="mt-1 text-xs text-muted-foreground">
                                <span className="font-medium text-foreground">{item.entry.value}</span>
                                {' '}{item.goal.unit} logged
                              </p>
                            )}
                          </div>
                          <div className="flex shrink-0 items-center gap-1 text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            <span className="text-[10px]">
                              {formatActivityTime(item.entry.created_at)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-all duration-200 group-hover/item:opacity-100 group-hover/item:translate-x-0.5 group-hover/item:-translate-y-0.5" />
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="mb-3 rounded-full bg-muted/50 p-4">
              <Activity className="h-6 w-6 text-muted-foreground/50" />
            </div>
            <p className="text-sm text-muted-foreground">
              No recent activity
            </p>
            <p className="mt-1 text-xs text-muted-foreground/70">
              Complete goals to see your progress here
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
