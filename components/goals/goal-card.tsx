'use client'

import { Goal, GoalStatus, GoalType } from '@/types'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Repeat,
  Target,
  Flag,
  Calendar,
  MoreHorizontal,
  Trash2,
  Pause,
  Play,
  CheckCircle2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { updateGoal, deleteGoal } from '@/lib/actions/goals'
import { useTransition } from 'react'
import Link from 'next/link'

interface GoalCardProps {
  goal: Goal
}

const typeConfig: Record<GoalType, { icon: typeof Target; label: string; accent: string }> = {
  habit: {
    icon: Repeat,
    label: 'Habit',
    accent: 'bg-chart-2/10 text-chart-2',
  },
  target: {
    icon: Target,
    label: 'Target',
    accent: 'bg-chart-1/10 text-chart-1',
  },
  milestone: {
    icon: Flag,
    label: 'Milestone',
    accent: 'bg-chart-4/10 text-chart-4',
  },
}

const statusConfig: Record<GoalStatus, { label: string; variant: 'default' | 'secondary' | 'outline' }> = {
  active: { label: 'Active', variant: 'default' },
  paused: { label: 'Paused', variant: 'secondary' },
  completed: { label: 'Completed', variant: 'outline' },
  archived: { label: 'Archived', variant: 'secondary' },
}

function getProgress(goal: Goal): number | null {
  if (goal.goal_type === 'target' && goal.target_value && goal.current_value !== null) {
    return Math.min(100, Math.round((goal.current_value / goal.target_value) * 100))
  }
  return null
}

function formatDueDate(dueDate: string | null): string | null {
  if (!dueDate) return null
  const date = new Date(dueDate)
  const now = new Date()
  const diffTime = date.getTime() - now.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays < 0) return 'Overdue'
  if (diffDays === 0) return 'Due today'
  if (diffDays === 1) return 'Due tomorrow'
  if (diffDays <= 7) return `${diffDays} days left`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function GoalCard({ goal }: GoalCardProps) {
  const [isPending, startTransition] = useTransition()
  const TypeIcon = typeConfig[goal.goal_type].icon
  const progress = getProgress(goal)
  const dueDateText = formatDueDate(goal.due_date)
  const isOverdue = dueDateText === 'Overdue'

  const handleStatusChange = (newStatus: GoalStatus) => {
    startTransition(async () => {
      await updateGoal(goal.id, { status: newStatus })
    })
  }

  const handleDelete = () => {
    startTransition(async () => {
      await deleteGoal(goal.id)
    })
  }

  return (
    <Card
      className={cn(
        'group relative overflow-hidden border-border/40 bg-card/50 transition-all duration-300',
        'hover:border-border/60 hover:shadow-md',
        isPending && 'opacity-60 pointer-events-none'
      )}
    >
      {/* Decorative corner accent */}
      <div
        className="absolute -right-3 -top-3 h-12 w-12 rotate-45 transition-all duration-300 group-hover:scale-110"
        style={{ backgroundColor: goal.color + '15' }}
      />

      {/* Color indicator bar */}
      <div
        className="absolute left-0 top-0 h-full w-1 transition-all duration-300 group-hover:w-1.5"
        style={{ backgroundColor: goal.color }}
      />

      <CardContent className="p-0">
        <div className="p-6 pl-5">
          {/* Header with type badge and menu */}
          <div className="mb-4 flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-105',
                  typeConfig[goal.goal_type].accent
                )}
              >
                <TypeIcon className="h-4 w-4" />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                  {typeConfig[goal.goal_type].label}
                </span>
                <Badge
                  variant={statusConfig[goal.status].variant}
                  className="h-5 text-[10px]"
                >
                  {statusConfig[goal.status].label}
                </Badge>
              </div>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  className="opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                >
                  <MoreHorizontal className="h-4 w-4" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                {goal.status === 'active' && (
                  <DropdownMenuItem onClick={() => handleStatusChange('paused')}>
                    <Pause className="mr-2 h-4 w-4" />
                    Pause
                  </DropdownMenuItem>
                )}
                {goal.status === 'paused' && (
                  <DropdownMenuItem onClick={() => handleStatusChange('active')}>
                    <Play className="mr-2 h-4 w-4" />
                    Resume
                  </DropdownMenuItem>
                )}
                {goal.status !== 'completed' && (
                  <DropdownMenuItem onClick={() => handleStatusChange('completed')}>
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Complete
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleDelete}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Title and description */}
          <Link href={`/goals/${goal.id}`} className="block">
            <h3 className="mb-2 text-lg font-semibold tracking-tight text-foreground transition-colors group-hover:text-foreground/80">
              {goal.title}
            </h3>
            {goal.description && (
              <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                {goal.description}
              </p>
            )}
          </Link>

          {/* Progress bar for target goals */}
          {progress !== null && (
            <div className="mb-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Progress</span>
                <span className="text-xs font-medium text-foreground">{progress}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted/50">
                <div
                  className="h-full rounded-full transition-all duration-500 ease-out"
                  style={{
                    width: `${progress}%`,
                    backgroundColor: goal.color,
                  }}
                />
              </div>
              {goal.unit && (
                <p className="mt-2 text-xs text-muted-foreground">
                  {goal.current_value} / {goal.target_value} {goal.unit}
                </p>
              )}
            </div>
          )}

          {/* Frequency for habits */}
          {goal.goal_type === 'habit' && goal.frequency && (
            <div className="mb-4 flex items-center gap-2">
              <Repeat className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs capitalize text-muted-foreground">
                {goal.frequency}
              </span>
            </div>
          )}

          {/* Footer with due date */}
          {dueDateText && (
            <div className="flex items-center gap-2 border-t border-border/40 pt-4">
              <Calendar
                className={cn(
                  'h-3.5 w-3.5',
                  isOverdue ? 'text-destructive' : 'text-muted-foreground'
                )}
              />
              <span
                className={cn(
                  'text-xs',
                  isOverdue ? 'font-medium text-destructive' : 'text-muted-foreground'
                )}
              >
                {dueDateText}
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
