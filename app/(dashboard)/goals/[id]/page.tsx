import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns'
import {
  ArrowLeft,
  Repeat,
  Target,
  Flag,
  Calendar,
  MoreHorizontal,
  Trash2,
  Pause,
  Play,
  CheckCircle2,
  Pencil,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { getGoalEntries, getMilestones } from '@/lib/actions/goal-entries'
import { updateGoal, deleteGoal } from '@/lib/actions/goals'
import { HabitTracker } from '@/components/goals/habit-tracker'
import { TargetProgress } from '@/components/goals/target-progress'
import { MilestoneList } from '@/components/goals/milestone-list'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { GoalType, GoalStatus } from '@/types'
import { cn } from '@/lib/utils'
import { redirect } from 'next/navigation'

interface GoalDetailPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: GoalDetailPageProps): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()
  const { data: goal } = await supabase
    .from('goals')
    .select('title')
    .eq('id', id)
    .single()

  return {
    title: goal ? `${goal.title} | Goal Helper` : 'Goal | Goal Helper',
    description: 'Track and manage your goal progress',
  }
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

async function handleStatusChange(goalId: string, newStatus: GoalStatus) {
  'use server'
  await updateGoal(goalId, { status: newStatus })
}

async function handleDelete(goalId: string) {
  'use server'
  await deleteGoal(goalId)
  redirect('/goals')
}

export default async function GoalDetailPage({ params }: GoalDetailPageProps) {
  const { id } = await params
  const supabase = await createClient()

  // Get goal data
  const { data: goal, error } = await supabase
    .from('goals')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !goal) {
    notFound()
  }

  // Get entries for the past 3 months (for habit tracker)
  const now = new Date()
  const threeMonthsAgo = subMonths(startOfMonth(now), 2)
  const endDate = format(endOfMonth(now), 'yyyy-MM-dd')
  const startDate = format(threeMonthsAgo, 'yyyy-MM-dd')

  const entries = await getGoalEntries(id, startDate, endDate)

  // Get milestones for milestone-type goals
  let milestones: Awaited<ReturnType<typeof getMilestones>> = []
  if (goal.goal_type === 'milestone') {
    milestones = await getMilestones(id)
  }

  const TypeIcon = typeConfig[goal.goal_type as GoalType].icon

  const formatDueDate = (dueDate: string | null): string | null => {
    if (!dueDate) return null
    const date = new Date(dueDate)
    return format(date, 'MMMM d, yyyy')
  }

  return (
    <div className="relative min-h-screen">
      {/* Decorative background elements */}
      <div className="pointer-events-none absolute right-0 top-0 h-96 w-96 opacity-[0.02]">
        <svg viewBox="0 0 200 200" fill="currentColor">
          <circle cx="150" cy="50" r="40" />
          <rect x="20" y="80" width="60" height="60" />
          <circle cx="100" cy="160" r="30" />
        </svg>
      </div>

      {/* Color accent bar at top */}
      <div
        className="absolute left-0 top-0 h-1 w-full"
        style={{ backgroundColor: goal.color }}
      />

      <div className="p-8 lg:p-12">
        {/* Back navigation */}
        <Link
          href="/goals"
          className="group mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          Back to Goals
        </Link>

        {/* Header section */}
        <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex-1">
            {/* Type and status badges */}
            <div className="mb-4 flex items-center gap-3">
              <div
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-lg',
                  typeConfig[goal.goal_type as GoalType].accent
                )}
              >
                <TypeIcon className="h-5 w-5" />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                  {typeConfig[goal.goal_type as GoalType].label}
                </span>
                <Badge variant={statusConfig[goal.status as GoalStatus].variant}>
                  {statusConfig[goal.status as GoalStatus].label}
                </Badge>
              </div>
            </div>

            {/* Title */}
            <h1 className="mb-3 text-3xl font-semibold tracking-tight text-foreground lg:text-4xl">
              {goal.title}
            </h1>

            {/* Description */}
            {goal.description && (
              <p className="mb-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
                {goal.description}
              </p>
            )}

            {/* Meta info */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              {goal.frequency && (
                <div className="flex items-center gap-2">
                  <Repeat className="h-4 w-4" />
                  <span className="capitalize">{goal.frequency}</span>
                </div>
              )}
              {goal.due_date && (
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>Due {formatDueDate(goal.due_date)}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <div
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: goal.color }}
                />
                <span>Created {format(new Date(goal.created_at), 'MMM d, yyyy')}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                  <MoreHorizontal className="h-4 w-4" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {goal.status === 'active' && (
                  <form action={handleStatusChange.bind(null, id, 'paused')}>
                    <DropdownMenuItem asChild>
                      <button type="submit" className="w-full">
                        <Pause className="mr-2 h-4 w-4" />
                        Pause Goal
                      </button>
                    </DropdownMenuItem>
                  </form>
                )}
                {goal.status === 'paused' && (
                  <form action={handleStatusChange.bind(null, id, 'active')}>
                    <DropdownMenuItem asChild>
                      <button type="submit" className="w-full">
                        <Play className="mr-2 h-4 w-4" />
                        Resume Goal
                      </button>
                    </DropdownMenuItem>
                  </form>
                )}
                {goal.status !== 'completed' && (
                  <form action={handleStatusChange.bind(null, id, 'completed')}>
                    <DropdownMenuItem asChild>
                      <button type="submit" className="w-full">
                        <CheckCircle2 className="mr-2 h-4 w-4" />
                        Mark Complete
                      </button>
                    </DropdownMenuItem>
                  </form>
                )}
                <DropdownMenuSeparator />
                <form action={handleDelete.bind(null, id)}>
                  <DropdownMenuItem asChild>
                    <button
                      type="submit"
                      className="w-full text-destructive focus:text-destructive"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete Goal
                    </button>
                  </DropdownMenuItem>
                </form>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Divider */}
        <div className="mb-8 h-px bg-border/40" />

        {/* Tracking components based on goal type */}
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Habit Tracker for habit-type goals */}
          {goal.goal_type === 'habit' && (
            <div className="lg:col-span-2">
              <HabitTracker
                goalId={id}
                entries={entries}
                color={goal.color}
                frequency={goal.frequency}
              />
            </div>
          )}

          {/* Target Progress for target-type goals */}
          {goal.goal_type === 'target' && (
            <div className="lg:col-span-2">
              <TargetProgress
                goalId={id}
                currentValue={goal.current_value ?? 0}
                targetValue={goal.target_value ?? 100}
                unit={goal.unit}
                color={goal.color}
              />
            </div>
          )}

          {/* Milestone List for milestone-type goals */}
          {goal.goal_type === 'milestone' && (
            <div className="lg:col-span-2">
              <MilestoneList
                goalId={id}
                milestones={milestones}
                color={goal.color}
              />
            </div>
          )}
        </div>

        {/* Recent activity section placeholder */}
        <div className="mt-12">
          <div className="flex items-center gap-2">
            <div className="h-1 w-6 rounded-full bg-foreground" />
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
              Activity
            </span>
          </div>
          <h2 className="mt-2 text-xl font-semibold tracking-tight">
            Recent Updates
          </h2>
          <div className="mt-4 rounded-lg border border-dashed border-border/60 bg-card/30 py-12 text-center">
            <p className="text-sm text-muted-foreground">
              Activity history coming soon...
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
