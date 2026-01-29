import { Metadata } from 'next'
import { getGoals } from '@/lib/actions/goals'
import { GoalCard } from '@/components/goals/goal-card'
import { CreateGoalDialog } from '@/components/goals/create-goal-dialog'
import { Target, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { GoalStatus } from '@/types'

export const metadata: Metadata = {
  title: 'Goals | Goal Helper',
  description: 'Track and manage your personal goals',
}

interface GoalsPageProps {
  searchParams: Promise<{
    status?: GoalStatus
  }>
}

export default async function GoalsPage({ searchParams }: GoalsPageProps) {
  const params = await searchParams
  const goals = await getGoals()

  // Filter by status if provided
  const filteredGoals = params.status
    ? goals.filter((goal) => goal.status === params.status)
    : goals

  const activeCount = goals.filter((g) => g.status === 'active').length
  const completedCount = goals.filter((g) => g.status === 'completed').length
  const pausedCount = goals.filter((g) => g.status === 'paused').length

  return (
    <div className="relative">
      {/* Decorative background elements */}
      <div className="pointer-events-none absolute right-0 top-0 h-96 w-96 opacity-[0.02]">
        <svg viewBox="0 0 200 200" fill="currentColor">
          <circle cx="150" cy="50" r="40" />
          <rect x="20" y="80" width="60" height="60" />
          <circle cx="100" cy="160" r="30" />
          <rect x="140" y="120" width="45" height="45" />
        </svg>
      </div>

      <div className="p-8 lg:p-12">
        {/* Header section */}
        <div className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="h-1 w-8 rounded-full bg-foreground" />
              <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                Goals
              </span>
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              Your Goals
            </h1>
            <p className="text-muted-foreground">
              Track progress and stay focused on what matters most.
            </p>
          </div>

          <CreateGoalDialog>
            <Button className="group gap-2 shadow-sm">
              <Plus className="h-4 w-4 transition-transform duration-200 group-hover:rotate-90" />
              New Goal
            </Button>
          </CreateGoalDialog>
        </div>

        {/* Stats summary */}
        <div className="mb-8 flex flex-wrap gap-6">
          <StatusPill label="Active" count={activeCount} active={!params.status || params.status === 'active'} href="/goals" />
          <StatusPill label="Completed" count={completedCount} active={params.status === 'completed'} href="/goals?status=completed" />
          <StatusPill label="Paused" count={pausedCount} active={params.status === 'paused'} href="/goals?status=paused" />
        </div>

        {/* Goals grid */}
        {filteredGoals.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredGoals.map((goal, index) => (
              <div
                key={goal.id}
                className="animate-in fade-in slide-in-from-bottom-4 duration-500"
                style={{ animationDelay: `${index * 100}ms`, animationFillMode: 'backwards' }}
              >
                <GoalCard goal={goal} />
              </div>
            ))}
          </div>
        ) : (
          <EmptyState hasGoals={goals.length > 0} />
        )}
      </div>
    </div>
  )
}

function StatusPill({
  label,
  count,
  active,
  href,
}: {
  label: string
  count: number
  active: boolean
  href: string
}) {
  return (
    <a
      href={href}
      className={`
        group flex items-center gap-3 rounded-full border px-4 py-2 transition-all duration-200
        ${
          active
            ? 'border-foreground bg-foreground text-background'
            : 'border-border/40 bg-card/50 hover:border-border hover:bg-muted/30'
        }
      `}
    >
      <span className="text-sm font-medium">{label}</span>
      <span
        className={`
          flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-medium
          ${active ? 'bg-background/20 text-background' : 'bg-muted text-muted-foreground'}
        `}
      >
        {count}
      </span>
    </a>
  )
}

function EmptyState({ hasGoals }: { hasGoals: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/60 bg-card/30 py-20">
      {/* Decorative icon container */}
      <div className="relative mb-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-muted/50">
          <Target className="h-8 w-8 text-muted-foreground/50" />
        </div>
        {/* Decorative accents */}
        <div className="absolute -right-1 -top-1 h-4 w-4 rounded-full bg-chart-1/20" />
        <div className="absolute -bottom-1 -left-1 h-3 w-3 rounded-full bg-chart-2/20" />
      </div>

      <h3 className="mb-2 text-lg font-semibold text-foreground">
        {hasGoals ? 'No goals match this filter' : 'No goals yet'}
      </h3>
      <p className="mb-6 max-w-sm text-center text-sm text-muted-foreground">
        {hasGoals
          ? 'Try selecting a different status filter or create a new goal.'
          : 'Create your first goal to start tracking your progress and building better habits.'}
      </p>

      {!hasGoals && (
        <CreateGoalDialog>
          <Button className="group gap-2">
            <Plus className="h-4 w-4 transition-transform duration-200 group-hover:rotate-90" />
            Create your first goal
          </Button>
        </CreateGoalDialog>
      )}
    </div>
  )
}
