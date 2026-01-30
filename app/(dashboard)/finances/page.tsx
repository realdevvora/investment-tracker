import { Metadata } from 'next'
import { getInvestments } from '@/lib/actions/investments'
import { InvestmentCard } from '@/components/finances/investment-card'
import { CreateInvestmentDialog } from '@/components/finances/create-investment-dialog'
import { ProjectionCalculator } from '@/components/finances/projection-calculator'
import { TrendingUp, TrendingDown, Plus, DollarSign, PiggyBank, BarChart3 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Finances | Goal Helper',
  description: 'Track and manage your investments',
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

export default async function FinancesPage() {
  const investments = await getInvestments()

  // Calculate summary statistics
  const totalValue = investments.reduce((sum, inv) => sum + inv.current_value, 0)
  const totalPrincipal = investments.reduce((sum, inv) => sum + inv.principal, 0)
  const totalGainLoss = totalValue - totalPrincipal
  const totalGainLossPercent = totalPrincipal > 0
    ? ((totalValue - totalPrincipal) / totalPrincipal) * 100
    : 0
  const isPositive = totalGainLoss >= 0

  return (
    <div className="relative">
      {/* Decorative background elements - editorial style geometric shapes */}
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
                Investments
              </span>
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              Your Portfolio
            </h1>
            <p className="text-muted-foreground">
              Monitor performance and track your financial growth.
            </p>
          </div>

          <CreateInvestmentDialog>
            <Button className="group gap-2 shadow-sm">
              <Plus className="h-4 w-4 transition-transform duration-200 group-hover:rotate-90" />
              New Investment
            </Button>
          </CreateInvestmentDialog>
        </div>

        {/* Summary Cards - Editorial magazine style with bold typography */}
        <div className="mb-10 grid gap-4 sm:grid-cols-3">
          {/* Total Value Card */}
          <div
            className="group relative overflow-hidden rounded-2xl border border-border/40 bg-gradient-to-br from-card/80 to-card/50 p-6 transition-all duration-300 hover:border-border/60 hover:shadow-lg"
          >
            {/* Decorative accent line */}
            <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-chart-1 via-chart-2 to-chart-4" />

            {/* Subtle pattern overlay */}
            <div className="absolute inset-0 opacity-[0.02]">
              <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <pattern id="grid1" width="10" height="10" patternUnits="userSpaceOnUse">
                  <path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" strokeWidth="0.5" />
                </pattern>
                <rect width="100" height="100" fill="url(#grid1)" />
              </svg>
            </div>

            <div className="relative">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                  Total Value
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-chart-1/10 transition-transform duration-200 group-hover:scale-105">
                  <DollarSign className="h-5 w-5 text-chart-1" />
                </div>
              </div>
              <p className="text-3xl font-bold tracking-tight text-foreground lg:text-4xl">
                {formatCurrency(totalValue)}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Across {investments.length} investment{investments.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>

          {/* Total Invested Card */}
          <div
            className="group relative overflow-hidden rounded-2xl border border-border/40 bg-gradient-to-br from-card/80 to-card/50 p-6 transition-all duration-300 hover:border-border/60 hover:shadow-lg"
          >
            {/* Decorative accent line */}
            <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-chart-2 to-chart-3" />

            {/* Subtle pattern overlay */}
            <div className="absolute inset-0 opacity-[0.02]">
              <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <pattern id="dots1" width="8" height="8" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="2" r="1" fill="currentColor" />
                </pattern>
                <rect width="100" height="100" fill="url(#dots1)" />
              </svg>
            </div>

            <div className="relative">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                  Total Invested
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-chart-2/10 transition-transform duration-200 group-hover:scale-105">
                  <PiggyBank className="h-5 w-5 text-chart-2" />
                </div>
              </div>
              <p className="text-3xl font-bold tracking-tight text-foreground lg:text-4xl">
                {formatCurrency(totalPrincipal)}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Principal amount
              </p>
            </div>
          </div>

          {/* Total Gain/Loss Card */}
          <div
            className={cn(
              'group relative overflow-hidden rounded-2xl border border-border/40 bg-gradient-to-br from-card/80 to-card/50 p-6 transition-all duration-300 hover:border-border/60 hover:shadow-lg'
            )}
          >
            {/* Decorative accent line - color changes based on gain/loss */}
            <div
              className={cn(
                'absolute left-0 top-0 h-1 w-full',
                isPositive
                  ? 'bg-gradient-to-r from-emerald-400 to-emerald-600'
                  : 'bg-gradient-to-r from-rose-400 to-rose-600'
              )}
            />

            {/* Subtle diagonal lines pattern */}
            <div className="absolute inset-0 opacity-[0.02]">
              <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <pattern id="diag1" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <line x1="0" y1="0" x2="0" y2="8" stroke="currentColor" strokeWidth="0.5" />
                </pattern>
                <rect width="100" height="100" fill="url(#diag1)" />
              </svg>
            </div>

            <div className="relative">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                  Total Gain/Loss
                </span>
                <div
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105',
                    isPositive ? 'bg-emerald-500/10' : 'bg-rose-500/10'
                  )}
                >
                  {isPositive ? (
                    <TrendingUp className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <TrendingDown className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                  )}
                </div>
              </div>
              <p
                className={cn(
                  'text-3xl font-bold tracking-tight lg:text-4xl',
                  isPositive
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                )}
              >
                {isPositive ? '+' : ''}{formatCurrency(totalGainLoss)}
              </p>
              <p
                className={cn(
                  'mt-2 text-sm font-medium',
                  isPositive
                    ? 'text-emerald-600/80 dark:text-emerald-400/80'
                    : 'text-rose-600/80 dark:text-rose-400/80'
                )}
              >
                {formatPercentage(totalGainLossPercent)} return
              </p>
            </div>
          </div>
        </div>

        {/* Investments grid */}
        {investments.length > 0 ? (
          <>
            <div className="mb-6 flex items-center gap-2">
              <div className="h-1 w-4 rounded-full bg-muted-foreground/30" />
              <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                All Investments
              </span>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {investments.map((investment, index) => (
                <div
                  key={investment.id}
                  className="animate-in fade-in slide-in-from-bottom-4 duration-500"
                  style={{ animationDelay: `${index * 100}ms`, animationFillMode: 'backwards' }}
                >
                  <InvestmentCard investment={investment} />
                </div>
              ))}
            </div>

            {/* Projection Calculator Section */}
            <div className="mt-16 border-t border-border/30 pt-12">
              <ProjectionCalculator investments={investments} />
            </div>
          </>
        ) : (
          <EmptyState />
        )}
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/60 bg-card/30 py-20">
      {/* Decorative icon container */}
      <div className="relative mb-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-muted/50">
          <BarChart3 className="h-8 w-8 text-muted-foreground/50" />
        </div>
        {/* Decorative accents */}
        <div className="absolute -right-1 -top-1 h-4 w-4 rounded-full bg-chart-1/20" />
        <div className="absolute -bottom-1 -left-1 h-3 w-3 rounded-full bg-chart-2/20" />
      </div>

      <h3 className="mb-2 text-lg font-semibold text-foreground">
        No investments yet
      </h3>
      <p className="mb-6 max-w-sm text-center text-sm text-muted-foreground">
        Start tracking your portfolio by adding your first investment to monitor performance and growth.
      </p>

      <CreateInvestmentDialog>
        <Button className="group gap-2">
          <Plus className="h-4 w-4 transition-transform duration-200 group-hover:rotate-90" />
          Add your first investment
        </Button>
      </CreateInvestmentDialog>
    </div>
  )
}
