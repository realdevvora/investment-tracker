'use client'

import { Investment } from '@/types'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  TrendingUp,
  TrendingDown,
  MoreHorizontal,
  Trash2,
  Pencil,
  Banknote,
  LineChart,
  Landmark,
  Coins,
  Wallet,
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
import { deleteInvestment } from '@/lib/actions/investments'
import { useTransition } from 'react'

interface InvestmentCardProps {
  investment: Investment
  onEdit?: (investment: Investment) => void
}

const typeConfig: Record<string, { icon: typeof Banknote; accent: string }> = {
  stocks: {
    icon: LineChart,
    accent: 'bg-chart-1/10 text-chart-1',
  },
  bonds: {
    icon: Landmark,
    accent: 'bg-chart-2/10 text-chart-2',
  },
  crypto: {
    icon: Coins,
    accent: 'bg-chart-4/10 text-chart-4',
  },
  'real-estate': {
    icon: Landmark,
    accent: 'bg-chart-3/10 text-chart-3',
  },
  savings: {
    icon: Wallet,
    accent: 'bg-chart-5/10 text-chart-5',
  },
  other: {
    icon: Banknote,
    accent: 'bg-muted text-muted-foreground',
  },
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

function formatPercentage(value: number): string {
  const sign = value >= 0 ? '+' : ''
  return `${sign}${value.toFixed(2)}%`
}

export function InvestmentCard({ investment, onEdit }: InvestmentCardProps) {
  const [isPending, startTransition] = useTransition()

  const config = typeConfig[investment.investment_type] || typeConfig.other
  const TypeIcon = config.icon

  const gainLoss = investment.current_value - investment.principal
  const gainLossPercent = investment.principal > 0
    ? ((investment.current_value - investment.principal) / investment.principal) * 100
    : 0
  const isPositive = gainLoss >= 0

  const handleDelete = () => {
    startTransition(async () => {
      await deleteInvestment(investment.id)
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
        style={{ backgroundColor: investment.color + '15' }}
      />

      {/* Color indicator bar */}
      <div
        className="absolute left-0 top-0 h-full w-1 transition-all duration-300 group-hover:w-1.5"
        style={{ backgroundColor: investment.color }}
      />

      <CardContent className="p-0">
        <div className="p-6 pl-5">
          {/* Header with type badge and menu */}
          <div className="mb-4 flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-105',
                  config.accent
                )}
              >
                <TypeIcon className="h-4 w-4" />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                  Investment
                </span>
                <Badge
                  variant="outline"
                  className="h-5 text-[10px] capitalize"
                >
                  {investment.investment_type.replace('-', ' ')}
                </Badge>
              </div>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                >
                  <MoreHorizontal className="h-4 w-4" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                {onEdit && (
                  <DropdownMenuItem onClick={() => onEdit(investment)}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Edit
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

          {/* Investment name */}
          <h3 className="mb-4 text-lg font-semibold tracking-tight text-foreground transition-colors group-hover:text-foreground/80">
            {investment.name}
          </h3>

          {/* Value display - editorial style with large numbers */}
          <div className="mb-4 space-y-3">
            {/* Current Value - Hero number */}
            <div>
              <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                Current Value
              </span>
              <p className="text-2xl font-semibold tracking-tight text-foreground">
                {formatCurrency(investment.current_value)}
              </p>
            </div>

            {/* Principal */}
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-muted-foreground">Principal</span>
              <span className="text-sm font-medium text-foreground">
                {formatCurrency(investment.principal)}
              </span>
            </div>
          </div>

          {/* Gain/Loss footer with color coding */}
          <div
            className={cn(
              'flex items-center justify-between rounded-lg px-3 py-2.5 transition-colors',
              isPositive ? 'bg-emerald-500/10' : 'bg-rose-500/10'
            )}
          >
            <div className="flex items-center gap-2">
              {isPositive ? (
                <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <TrendingDown className="h-4 w-4 text-rose-600 dark:text-rose-400" />
              )}
              <span
                className={cn(
                  'text-sm font-semibold',
                  isPositive
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                )}
              >
                {formatCurrency(Math.abs(gainLoss))}
              </span>
            </div>
            <span
              className={cn(
                'text-xs font-medium',
                isPositive
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              )}
            >
              {formatPercentage(gainLossPercent)}
            </span>
          </div>

          {/* Interest rate if available */}
          {investment.interest_rate !== null && (
            <div className="mt-3 flex items-center justify-between border-t border-border/40 pt-3">
              <span className="text-xs text-muted-foreground">Interest Rate</span>
              <span className="text-xs font-medium text-foreground">
                {investment.interest_rate}% APY
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
