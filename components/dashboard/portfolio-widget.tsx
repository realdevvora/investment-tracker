'use client'

import { Investment } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, TrendingDown, ArrowUpRight, Wallet, LineChart } from 'lucide-react'
import { cn } from '@/lib/utils'
import Link from 'next/link'

interface PortfolioWidgetProps {
  investments: Investment[]
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

function formatCompactCurrency(value: number): string {
  if (Math.abs(value) >= 1000000) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(value)
  }
  return formatCurrency(value)
}

function formatPercentage(value: number): string {
  const sign = value >= 0 ? '+' : ''
  return `${sign}${value.toFixed(1)}%`
}

export function PortfolioWidget({ investments }: PortfolioWidgetProps) {
  const totalValue = investments.reduce((sum, inv) => sum + inv.current_value, 0)
  const totalPrincipal = investments.reduce((sum, inv) => sum + inv.principal, 0)
  const totalGainLoss = totalValue - totalPrincipal
  const totalGainLossPercent = totalPrincipal > 0
    ? ((totalValue - totalPrincipal) / totalPrincipal) * 100
    : 0
  const isPositive = totalGainLoss >= 0

  // Top 3 investments by current value
  const topInvestments = [...investments]
    .sort((a, b) => b.current_value - a.current_value)
    .slice(0, 3)

  return (
    <Card className="group relative overflow-hidden border-border/40 bg-card/50 transition-all duration-300 hover:border-border/60 hover:shadow-sm">
      {/* Subtle gradient overlay */}
      <div className={cn(
        'pointer-events-none absolute inset-0 bg-gradient-to-br via-transparent',
        isPositive
          ? 'from-emerald-500/[0.02] to-teal-500/[0.02]'
          : 'from-rose-500/[0.02] to-red-500/[0.02]'
      )} />

      {/* Decorative chart pattern */}
      <div className="pointer-events-none absolute -right-4 -top-4 opacity-[0.04]">
        <LineChart className="h-16 w-16" />
      </div>

      <CardHeader className="border-b border-border/40 pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={cn(
              'flex h-8 w-8 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-105',
              isPositive ? 'bg-emerald-500/10' : 'bg-rose-500/10'
            )}>
              {isPositive ? (
                <TrendingUp className="h-4 w-4 text-emerald-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-rose-500" />
              )}
            </div>
            <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
              Portfolio
            </CardTitle>
          </div>
          <Link
            href="/finances"
            className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            View all
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </CardHeader>

      <CardContent className="pt-6">
        {investments.length > 0 ? (
          <>
            {/* Total value hero section */}
            <div className="mb-6">
              <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                Total Value
              </p>
              <p className="text-3xl font-semibold tracking-tight text-foreground">
                {formatCurrency(totalValue)}
              </p>
              <div className={cn(
                'mt-2 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5',
                isPositive ? 'bg-emerald-500/10' : 'bg-rose-500/10'
              )}>
                {isPositive ? (
                  <TrendingUp className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-rose-600 dark:text-rose-400" />
                )}
                <span className={cn(
                  'text-xs font-medium',
                  isPositive
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                )}>
                  {formatCompactCurrency(Math.abs(totalGainLoss))} ({formatPercentage(totalGainLossPercent)})
                </span>
              </div>
            </div>

            {/* Stats row */}
            <div className="mb-6 grid grid-cols-2 gap-4">
              <div className="relative">
                <div className="absolute -left-2 top-0 h-full w-0.5 rounded-full bg-muted-foreground/20" />
                <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                  Invested
                </p>
                <p className="text-lg font-semibold tracking-tight text-foreground">
                  {formatCompactCurrency(totalPrincipal)}
                </p>
              </div>
              <div className="relative">
                <div className={cn(
                  'absolute -left-2 top-0 h-full w-0.5 rounded-full',
                  isPositive ? 'bg-emerald-500/30' : 'bg-rose-500/30'
                )} />
                <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                  {isPositive ? 'Gain' : 'Loss'}
                </p>
                <p className={cn(
                  'text-lg font-semibold tracking-tight',
                  isPositive
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                )}>
                  {formatCompactCurrency(Math.abs(totalGainLoss))}
                </p>
              </div>
            </div>

            {/* Top investments */}
            <div className="space-y-2">
              <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                Top Holdings
              </p>
              {topInvestments.map((investment, index) => {
                const gainLoss = investment.current_value - investment.principal
                const gainLossPercent = investment.principal > 0
                  ? ((investment.current_value - investment.principal) / investment.principal) * 100
                  : 0
                const invIsPositive = gainLoss >= 0

                return (
                  <div
                    key={investment.id}
                    className="flex items-center justify-between rounded-lg border border-border/30 bg-background/50 p-3 transition-all duration-200 hover:border-border/60 hover:bg-muted/30"
                    style={{
                      animationDelay: `${index * 75}ms`,
                    }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="h-8 w-1 rounded-full"
                        style={{ backgroundColor: investment.color }}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          {investment.name}
                        </p>
                        <p className="text-[10px] capitalize text-muted-foreground">
                          {investment.investment_type.replace('-', ' ')}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-foreground">
                        {formatCompactCurrency(investment.current_value)}
                      </p>
                      <p className={cn(
                        'text-[10px] font-medium',
                        invIsPositive
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      )}>
                        {formatPercentage(gainLossPercent)}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="mb-3 rounded-full bg-muted/50 p-3">
              <Wallet className="h-5 w-5 text-muted-foreground/50" />
            </div>
            <p className="text-sm text-muted-foreground">
              No investments tracked
            </p>
            <Link
              href="/finances"
              className="mt-2 text-xs text-emerald-500 hover:underline"
            >
              Add your first investment
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
