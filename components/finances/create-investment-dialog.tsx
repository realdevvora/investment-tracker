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
import { Investment } from '@/types'
import { createInvestment, updateInvestment } from '@/lib/actions/investments'
import { Plus, CalendarIcon, LineChart, Landmark, Coins, Wallet, Banknote } from 'lucide-react'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'

const investmentColors = [
  { name: 'Emerald', value: '#10b981' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Violet', value: '#8b5cf6' },
  { name: 'Amber', value: '#f59e0b' },
  { name: 'Rose', value: '#f43f5e' },
  { name: 'Cyan', value: '#06b6d4' },
  { name: 'Coral', value: '#f97316' },
  { name: 'Slate', value: '#64748b' },
]

const investmentTypes = [
  { value: 'stocks', label: 'Stocks', icon: LineChart },
  { value: 'bonds', label: 'Bonds', icon: Landmark },
  { value: 'crypto', label: 'Crypto', icon: Coins },
  { value: 'real-estate', label: 'Real Estate', icon: Landmark },
  { value: 'savings', label: 'Savings', icon: Wallet },
  { value: 'other', label: 'Other', icon: Banknote },
]

const formSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name is too long'),
  investment_type: z.string().min(1, 'Type is required'),
  principal: z.number().positive('Principal must be positive'),
  current_value: z.number().min(0, 'Current value must be non-negative'),
  interest_rate: z.number().min(0).max(100).optional().nullable(),
  start_date: z.date(),
  notes: z.string().max(500, 'Notes are too long').optional(),
  color: z.string(),
})

type FormValues = z.infer<typeof formSchema>

interface CreateInvestmentDialogProps {
  children?: React.ReactNode
  investment?: Investment
  onOpenChange?: (open: boolean) => void
  open?: boolean
}

export function CreateInvestmentDialog({
  children,
  investment,
  onOpenChange,
  open: controlledOpen,
}: CreateInvestmentDialogProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false)
  const [isPending, startTransition] = React.useTransition()
  const [showCalendar, setShowCalendar] = React.useState(false)

  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen
  const setOpen = isControlled ? onOpenChange! : setUncontrolledOpen

  const isEditing = !!investment

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: investment?.name || '',
      investment_type: investment?.investment_type || 'stocks',
      principal: investment?.principal || 0,
      current_value: investment?.current_value || 0,
      interest_rate: investment?.interest_rate ?? null,
      start_date: investment?.start_date ? new Date(investment.start_date) : new Date(),
      notes: investment?.notes || '',
      color: investment?.color || '#10b981',
    },
  })

  // Reset form when investment changes
  React.useEffect(() => {
    if (investment) {
      form.reset({
        name: investment.name,
        investment_type: investment.investment_type,
        principal: investment.principal,
        current_value: investment.current_value,
        interest_rate: investment.interest_rate,
        start_date: new Date(investment.start_date),
        notes: investment.notes || '',
        color: investment.color,
      })
    } else {
      form.reset({
        name: '',
        investment_type: 'stocks',
        principal: 0,
        current_value: 0,
        interest_rate: null,
        start_date: new Date(),
        notes: '',
        color: '#10b981',
      })
    }
  }, [investment, form])

  const selectedColor = form.watch('color')
  const selectedType = form.watch('investment_type')

  const onSubmit = (values: FormValues) => {
    startTransition(async () => {
      try {
        const data = {
          name: values.name,
          investment_type: values.investment_type,
          principal: values.principal,
          current_value: values.current_value,
          interest_rate: values.interest_rate ?? null,
          start_date: values.start_date.toISOString().split('T')[0],
          notes: values.notes || null,
          color: values.color,
        }

        if (isEditing && investment) {
          await updateInvestment(investment.id, data)
        } else {
          await createInvestment(data)
        }

        form.reset()
        setOpen(false)
      } catch (error) {
        console.error('Failed to save investment:', error)
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {children && <DialogTrigger asChild>{children}</DialogTrigger>}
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
              {isEditing ? 'Edit Investment' : 'New Investment'}
            </span>
          </div>
          <DialogTitle className="text-2xl font-semibold tracking-tight">
            {isEditing ? 'Update investment details' : 'Track a new investment'}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {isEditing
              ? 'Modify the details of your investment to keep your portfolio accurate.'
              : 'Add an investment to monitor its performance and track your portfolio growth.'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
            {/* Investment Type Selection */}
            <FormField
              control={form.control}
              name="investment_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                    Investment Type
                  </FormLabel>
                  <div className="grid grid-cols-3 gap-3">
                    {investmentTypes.map((type) => {
                      const Icon = type.icon
                      const isSelected = field.value === type.value
                      return (
                        <button
                          key={type.value}
                          type="button"
                          onClick={() => field.onChange(type.value)}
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
                          <span className="text-xs font-medium">{type.label}</span>
                        </button>
                      )
                    })}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Name */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                    Name
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Apple Inc. (AAPL)"
                      className="h-11"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Principal and Current Value */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="principal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                      Principal ($)
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="10,000"
                        className="h-11"
                        value={field.value || ''}
                        onChange={(e) => {
                          const val = e.target.value
                          field.onChange(val === '' ? 0 : Number(val))
                        }}
                        onBlur={field.onBlur}
                        name={field.name}
                        ref={field.ref}
                      />
                    </FormControl>
                    <FormDescription className="text-xs">
                      Amount initially invested
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="current_value"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                      Current Value ($)
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="12,500"
                        className="h-11"
                        value={field.value || ''}
                        onChange={(e) => {
                          const val = e.target.value
                          field.onChange(val === '' ? 0 : Number(val))
                        }}
                        onBlur={field.onBlur}
                        name={field.name}
                        ref={field.ref}
                      />
                    </FormControl>
                    <FormDescription className="text-xs">
                      Present market value
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Interest Rate */}
            <FormField
              control={form.control}
              name="interest_rate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                    Interest Rate (%)
                    <span className="ml-1 normal-case tracking-normal text-muted-foreground/60">
                      (optional)
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="4.5"
                      className="h-11"
                      value={field.value ?? ''}
                      onChange={(e) => {
                        const val = e.target.value
                        field.onChange(val === '' ? null : Number(val))
                      }}
                      onBlur={field.onBlur}
                      name={field.name}
                      ref={field.ref}
                    />
                  </FormControl>
                  <FormDescription className="text-xs">
                    Annual percentage yield (for fixed-income investments)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Start Date */}
            <FormField
              control={form.control}
              name="start_date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                    Start Date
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
                            if (date) {
                              field.onChange(date)
                              setShowCalendar(false)
                            }
                          }}
                          disabled={(date) => date > new Date()}
                          initialFocus
                        />
                      </div>
                    )}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Notes */}
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                    Notes
                    <span className="ml-1 normal-case tracking-normal text-muted-foreground/60">
                      (optional)
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Add any notes about this investment..."
                      className="min-h-20 resize-none"
                      {...field}
                    />
                  </FormControl>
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
                    {investmentColors.map((color) => (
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
                    {isEditing ? 'Saving...' : 'Creating...'}
                  </span>
                ) : (
                  isEditing ? 'Save Changes' : 'Add Investment'
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
