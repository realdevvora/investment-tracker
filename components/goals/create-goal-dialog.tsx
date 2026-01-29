'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { GoalType, Frequency } from '@/types'
import { createGoal } from '@/lib/actions/goals'
import { Plus, Repeat, Target, Flag, CalendarIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'

const goalColors = [
  { name: 'Coral', value: '#f97316' },
  { name: 'Rose', value: '#f43f5e' },
  { name: 'Violet', value: '#8b5cf6' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Cyan', value: '#06b6d4' },
  { name: 'Emerald', value: '#10b981' },
  { name: 'Amber', value: '#f59e0b' },
  { name: 'Slate', value: '#64748b' },
]

const formSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title is too long'),
  description: z.string().max(500, 'Description is too long').optional(),
  goal_type: z.enum(['habit', 'target', 'milestone'] as const),
  frequency: z.enum(['daily', 'weekly', 'monthly'] as const).optional(),
  target_value: z.number().positive().optional(),
  unit: z.string().max(50).optional(),
  due_date: z.date().optional(),
  color: z.string(),
})

type FormValues = z.infer<typeof formSchema>

interface CreateGoalDialogProps {
  children?: React.ReactNode
}

const typeConfig: Record<GoalType, { icon: typeof Target; description: string }> = {
  habit: {
    icon: Repeat,
    description: 'Track recurring activities',
  },
  target: {
    icon: Target,
    description: 'Reach a numeric goal',
  },
  milestone: {
    icon: Flag,
    description: 'Complete a checklist',
  },
}

export function CreateGoalDialog({ children }: CreateGoalDialogProps) {
  const [open, setOpen] = React.useState(false)
  const [isPending, startTransition] = React.useTransition()
  const [showCalendar, setShowCalendar] = React.useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      description: '',
      goal_type: 'habit',
      frequency: 'daily',
      color: '#3b82f6',
    },
  })

  const goalType = form.watch('goal_type')
  const selectedColor = form.watch('color')

  const onSubmit = (values: FormValues) => {
    startTransition(async () => {
      try {
        await createGoal({
          title: values.title,
          description: values.description || null,
          goal_type: values.goal_type,
          status: 'active',
          frequency: values.goal_type === 'habit' ? (values.frequency as Frequency) : null,
          target_value: values.goal_type === 'target' ? values.target_value || null : null,
          current_value: values.goal_type === 'target' ? 0 : null,
          unit: values.goal_type === 'target' ? values.unit || null : null,
          due_date: values.due_date ? values.due_date.toISOString().split('T')[0] : null,
          color: values.color,
        })
        form.reset()
        setOpen(false)
      } catch (error) {
        console.error('Failed to create goal:', error)
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            New Goal
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        {/* Decorative header accent */}
        <div
          className="absolute left-0 top-0 h-1 w-full"
          style={{ backgroundColor: selectedColor }}
        />

        <DialogHeader className="space-y-3 pt-2">
          <div className="flex items-center gap-2">
            <div className="h-1 w-6 rounded-full bg-foreground" />
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
              Create Goal
            </span>
          </div>
          <DialogTitle className="text-2xl font-semibold tracking-tight">
            Define your objective
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Set up a new goal to track your progress and stay motivated.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
            {/* Goal Type Selection */}
            <FormField
              control={form.control}
              name="goal_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                    Goal Type
                  </FormLabel>
                  <div className="grid grid-cols-3 gap-3">
                    {(Object.entries(typeConfig) as [GoalType, typeof typeConfig.habit][]).map(
                      ([type, config]) => {
                        const Icon = config.icon
                        const isSelected = field.value === type
                        return (
                          <button
                            key={type}
                            type="button"
                            onClick={() => field.onChange(type)}
                            className={cn(
                              'group relative flex flex-col items-center gap-2 rounded-lg border p-4 transition-all duration-200',
                              isSelected
                                ? 'border-foreground bg-foreground text-background'
                                : 'border-border/40 bg-card/50 hover:border-border hover:bg-muted/30'
                            )}
                          >
                            <Icon
                              className={cn(
                                'h-5 w-5 transition-transform duration-200',
                                !isSelected && 'group-hover:scale-110'
                              )}
                            />
                            <span className="text-xs font-medium capitalize">{type}</span>
                          </button>
                        )
                      }
                    )}
                  </div>
                  <FormDescription className="text-xs">
                    {typeConfig[goalType].description}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Title */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                    Title
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Read 30 minutes daily"
                      className="h-11"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Description */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                    Description
                    <span className="ml-1 normal-case tracking-normal text-muted-foreground/60">
                      (optional)
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Add more details about your goal..."
                      className="min-h-20 resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Conditional Fields based on Goal Type */}
            {goalType === 'habit' && (
              <FormField
                control={form.control}
                name="frequency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                      Frequency
                    </FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-11 w-full">
                          <SelectValue placeholder="Select frequency" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription className="text-xs">
                      How often do you want to complete this habit?
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {goalType === 'target' && (
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="target_value"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                        Target Value
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="e.g., 10000"
                          className="h-11"
                          value={field.value ?? ''}
                          onChange={(e) => {
                            const val = e.target.value
                            field.onChange(val === '' ? undefined : Number(val))
                          }}
                          onBlur={field.onBlur}
                          name={field.name}
                          ref={field.ref}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="unit"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                        Unit
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., steps, pages"
                          className="h-11"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {/* Due Date */}
            <FormField
              control={form.control}
              name="due_date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                    Due Date
                    <span className="ml-1 normal-case tracking-normal text-muted-foreground/60">
                      (optional)
                    </span>
                  </FormLabel>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowCalendar(!showCalendar)}
                      className={cn(
                        'flex h-11 w-full items-center gap-3 rounded-md border border-input bg-transparent px-3 text-sm transition-colors',
                        'hover:bg-muted/30',
                        !field.value && 'text-muted-foreground'
                      )}
                    >
                      <CalendarIcon className="h-4 w-4" />
                      {field.value
                        ? format(field.value, 'MMMM d, yyyy')
                        : 'Pick a date'}
                    </button>
                    {showCalendar && (
                      <div className="absolute left-0 top-full z-50 mt-2 rounded-lg border bg-popover p-3 shadow-lg">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={(date) => {
                            field.onChange(date)
                            setShowCalendar(false)
                          }}
                          disabled={(date) => date < new Date()}
                          initialFocus
                        />
                      </div>
                    )}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Color Selection */}
            <FormField
              control={form.control}
              name="color"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                    Color
                  </FormLabel>
                  <div className="flex flex-wrap gap-2">
                    {goalColors.map((color) => (
                      <button
                        key={color.value}
                        type="button"
                        onClick={() => field.onChange(color.value)}
                        className={cn(
                          'group relative h-8 w-8 rounded-full transition-all duration-200',
                          field.value === color.value
                            ? 'ring-2 ring-foreground ring-offset-2 ring-offset-background'
                            : 'hover:scale-110'
                        )}
                        style={{ backgroundColor: color.value }}
                        title={color.name}
                      >
                        <span className="sr-only">{color.name}</span>
                      </button>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Submit Button */}
            <div className="flex justify-end gap-3 border-t border-border/40 pt-6">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setOpen(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending} className="min-w-24">
                {isPending ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Creating...
                  </span>
                ) : (
                  'Create Goal'
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
