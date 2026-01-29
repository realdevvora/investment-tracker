'use client'

import * as React from 'react'
import { format } from 'date-fns'
import { Plus, Trash2, Calendar, GripVertical, Flag } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Milestone } from '@/types'
import {
  addMilestone,
  toggleMilestone,
  deleteMilestone,
} from '@/lib/actions/goal-entries'
import { useTransition } from 'react'

interface MilestoneListProps {
  goalId: string
  milestones: Milestone[]
  color: string
}

export function MilestoneList({ goalId, milestones, color }: MilestoneListProps) {
  const [isPending, startTransition] = useTransition()
  const [optimisticMilestones, setOptimisticMilestones] = React.useState(milestones)
  const [isAdding, setIsAdding] = React.useState(false)
  const [newTitle, setNewTitle] = React.useState('')
  const [newDueDate, setNewDueDate] = React.useState('')
  const inputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    setOptimisticMilestones(milestones)
  }, [milestones])

  React.useEffect(() => {
    if (isAdding && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isAdding])

  const completedCount = optimisticMilestones.filter((m) => m.completed).length
  const totalCount = optimisticMilestones.length
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  const handleToggle = (milestoneId: string) => {
    const milestone = optimisticMilestones.find((m) => m.id === milestoneId)
    if (!milestone) return

    setOptimisticMilestones(
      optimisticMilestones.map((m) =>
        m.id === milestoneId ? { ...m, completed: !m.completed } : m
      )
    )

    startTransition(async () => {
      try {
        await toggleMilestone(milestoneId)
      } catch {
        setOptimisticMilestones(milestones)
      }
    })
  }

  const handleAdd = () => {
    if (!newTitle.trim()) {
      setIsAdding(false)
      return
    }

    const tempMilestone: Milestone = {
      id: `temp-${Date.now()}`,
      goal_id: goalId,
      user_id: '',
      title: newTitle.trim(),
      completed: false,
      due_date: newDueDate || null,
      sort_order: optimisticMilestones.length,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    setOptimisticMilestones([...optimisticMilestones, tempMilestone])
    setNewTitle('')
    setNewDueDate('')
    setIsAdding(false)

    startTransition(async () => {
      try {
        await addMilestone(goalId, newTitle.trim(), newDueDate || null)
      } catch {
        setOptimisticMilestones(milestones)
      }
    })
  }

  const handleDelete = (milestoneId: string) => {
    setOptimisticMilestones(optimisticMilestones.filter((m) => m.id !== milestoneId))

    startTransition(async () => {
      try {
        await deleteMilestone(milestoneId)
      } catch {
        setOptimisticMilestones(milestones)
      }
    })
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAdd()
    } else if (e.key === 'Escape') {
      setIsAdding(false)
      setNewTitle('')
      setNewDueDate('')
    }
  }

  const sortedMilestones = [...optimisticMilestones].sort((a, b) => {
    // Completed items go to the bottom
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1
    }
    // Then sort by sort_order
    return a.sort_order - b.sort_order
  })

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
                Milestones
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-semibold tabular-nums tracking-tight">
                {completedCount}
              </span>
              <span className="text-muted-foreground">of {totalCount} complete</span>
            </div>
          </div>

          <div
            className="flex h-9 w-9 items-center justify-center rounded-lg"
            style={{ backgroundColor: color + '20' }}
          >
            <Flag className="h-4 w-4" style={{ color }} />
          </div>
        </div>

        {/* Progress bar */}
        {totalCount > 0 && (
          <div className="mb-6">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Overall Progress</span>
              <span className="text-xs font-medium">{progress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted/50">
              <div
                className={cn(
                  'h-full rounded-full transition-all duration-500 ease-out',
                  isPending && 'animate-pulse'
                )}
                style={{
                  width: `${progress}%`,
                  backgroundColor: color,
                }}
              />
            </div>
          </div>
        )}

        {/* Milestones list */}
        <div className="space-y-2">
          {sortedMilestones.map((milestone, index) => (
            <div
              key={milestone.id}
              className={cn(
                'group flex items-center gap-3 rounded-lg border border-border/40 bg-background/50 p-3 transition-all duration-200',
                'hover:border-border/60 hover:bg-muted/20',
                milestone.completed && 'opacity-60',
                milestone.id.startsWith('temp-') && 'animate-pulse'
              )}
              style={{
                animationDelay: `${index * 50}ms`,
              }}
            >
              {/* Drag handle (visual only for now) */}
              <GripVertical className="h-4 w-4 cursor-grab text-muted-foreground/30 transition-colors group-hover:text-muted-foreground/60" />

              {/* Checkbox */}
              <Checkbox
                checked={milestone.completed}
                onCheckedChange={() => handleToggle(milestone.id)}
                disabled={isPending || milestone.id.startsWith('temp-')}
                className="h-5 w-5"
                style={{
                  ['--checkbox-accent' as string]: color,
                }}
              />

              {/* Content */}
              <div className="flex-1 min-w-0">
                <p
                  className={cn(
                    'text-sm font-medium transition-all',
                    milestone.completed && 'text-muted-foreground line-through'
                  )}
                >
                  {milestone.title}
                </p>
                {milestone.due_date && (
                  <div className="mt-1 flex items-center gap-1 text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    <span className="text-xs">
                      {format(new Date(milestone.due_date), 'MMM d, yyyy')}
                    </span>
                  </div>
                )}
              </div>

              {/* Delete button */}
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={() => handleDelete(milestone.id)}
                disabled={isPending || milestone.id.startsWith('temp-')}
                className="opacity-0 transition-opacity group-hover:opacity-100"
              >
                <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
              </Button>
            </div>
          ))}

          {/* Empty state */}
          {sortedMilestones.length === 0 && !isAdding && (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border/60 py-8 text-center">
              <Flag className="mb-2 h-8 w-8 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">No milestones yet</p>
              <p className="text-xs text-muted-foreground/60">
                Add milestones to track your progress
              </p>
            </div>
          )}

          {/* Add new milestone form */}
          {isAdding && (
            <div className="rounded-lg border border-border/60 bg-muted/20 p-3">
              <div className="space-y-3">
                <Input
                  ref={inputRef}
                  placeholder="Milestone title..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="h-9"
                />
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <Input
                      type="date"
                      placeholder="Due date (optional)"
                      value={newDueDate}
                      onChange={(e) => setNewDueDate(e.target.value)}
                      onKeyDown={handleKeyDown}
                      className="h-9"
                    />
                  </div>
                  <Button
                    size="sm"
                    onClick={handleAdd}
                    disabled={!newTitle.trim() || isPending}
                  >
                    Add
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setIsAdding(false)
                      setNewTitle('')
                      setNewDueDate('')
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Add button */}
        {!isAdding && (
          <Button
            variant="ghost"
            className="mt-4 w-full justify-center gap-2 border border-dashed border-border/40 text-muted-foreground hover:border-border hover:text-foreground"
            onClick={() => setIsAdding(true)}
            disabled={isPending}
          >
            <Plus className="h-4 w-4" />
            Add Milestone
          </Button>
        )}
      </div>
    </div>
  )
}
