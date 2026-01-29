'use client'

import * as React from 'react'
import { TrendingUp, Edit3, Check, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { updateGoalProgress } from '@/lib/actions/goal-entries'
import { useTransition } from 'react'

interface TargetProgressProps {
  goalId: string
  currentValue: number
  targetValue: number
  unit: string | null
  color: string
}

export function TargetProgress({
  goalId,
  currentValue,
  targetValue,
  unit,
  color,
}: TargetProgressProps) {
  const [isEditing, setIsEditing] = React.useState(false)
  const [inputValue, setInputValue] = React.useState(currentValue.toString())
  const [isPending, startTransition] = useTransition()
  const [optimisticValue, setOptimisticValue] = React.useState(currentValue)
  const inputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    setOptimisticValue(currentValue)
    setInputValue(currentValue.toString())
  }, [currentValue])

  React.useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  const progress = Math.min(100, Math.round((optimisticValue / targetValue) * 100))
  const remaining = Math.max(0, targetValue - optimisticValue)
  const isComplete = optimisticValue >= targetValue

  const handleSave = () => {
    const newValue = parseFloat(inputValue)
    if (isNaN(newValue) || newValue < 0) {
      setInputValue(optimisticValue.toString())
      setIsEditing(false)
      return
    }

    setOptimisticValue(newValue)
    setIsEditing(false)

    startTransition(async () => {
      try {
        await updateGoalProgress(goalId, newValue)
      } catch {
        setOptimisticValue(currentValue)
      }
    })
  }

  const handleCancel = () => {
    setInputValue(optimisticValue.toString())
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave()
    } else if (e.key === 'Escape') {
      handleCancel()
    }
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
                Target Progress
              </span>
            </div>
          </div>

          <div
            className="flex h-9 w-9 items-center justify-center rounded-lg"
            style={{ backgroundColor: color + '20' }}
          >
            <TrendingUp className="h-4 w-4" style={{ color }} />
          </div>
        </div>

        {/* Main progress display */}
        <div className="mb-6">
          <div className="mb-4 flex items-end justify-between">
            {/* Current value - editable */}
            <div className="flex items-baseline gap-2">
              {isEditing ? (
                <div className="flex items-center gap-2">
                  <Input
                    ref={inputRef}
                    type="number"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="h-10 w-32 text-2xl font-semibold tabular-nums"
                    min={0}
                    step="any"
                  />
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={handleSave}
                    disabled={isPending}
                  >
                    <Check className="h-4 w-4 text-chart-2" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={handleCancel}
                    disabled={isPending}
                  >
                    <X className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="group flex items-baseline gap-2 transition-colors hover:opacity-80"
                  disabled={isPending}
                >
                  <span className="text-4xl font-semibold tabular-nums tracking-tight">
                    {optimisticValue.toLocaleString()}
                  </span>
                  {unit && (
                    <span className="text-lg text-muted-foreground">{unit}</span>
                  )}
                  <Edit3 className="ml-1 h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                </button>
              )}
            </div>

            {/* Target value */}
            <div className="text-right">
              <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                Target
              </p>
              <p className="text-lg font-medium tabular-nums">
                {targetValue.toLocaleString()} {unit}
              </p>
            </div>
          </div>

          {/* Progress bar */}
          <div className="relative">
            <div className="h-3 overflow-hidden rounded-full bg-muted/50">
              <div
                className={cn(
                  'h-full rounded-full transition-all duration-700 ease-out',
                  isPending && 'animate-pulse'
                )}
                style={{
                  width: `${progress}%`,
                  backgroundColor: color,
                }}
              />
            </div>

            {/* Progress percentage indicator */}
            <div
              className="absolute -top-1 transition-all duration-700 ease-out"
              style={{
                left: `${Math.min(progress, 95)}%`,
                transform: 'translateX(-50%)',
              }}
            >
              <div
                className="rounded-full px-2 py-0.5 text-xs font-medium text-white shadow-sm"
                style={{ backgroundColor: color }}
              >
                {progress}%
              </div>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 rounded-lg bg-muted/20 p-4">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
              Progress
            </p>
            <p className="mt-1 text-lg font-semibold tabular-nums">{progress}%</p>
          </div>
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
              Remaining
            </p>
            <p className="mt-1 text-lg font-semibold tabular-nums">
              {remaining.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
              Status
            </p>
            <p
              className={cn(
                'mt-1 text-lg font-semibold',
                isComplete ? 'text-chart-2' : 'text-foreground'
              )}
            >
              {isComplete ? 'Complete!' : 'In Progress'}
            </p>
          </div>
        </div>

        {/* Completion celebration */}
        {isComplete && (
          <div
            className="mt-4 rounded-lg p-4 text-center"
            style={{ backgroundColor: color + '10' }}
          >
            <p className="text-sm font-medium" style={{ color }}>
              Congratulations! You have reached your target!
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
