'use client'

import { useState, useMemo } from 'react'
import { Investment } from '@/types'
import { ProjectionChart } from './projection-chart'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'
import { Calculator, TrendingUp, Calendar, Sparkles } from 'lucide-react'

interface ProjectionCalculatorProps {
  investments: Investment[]
}

interface ProjectionDataPoint {
  year: number
  Total: number
  [key: string]: number
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}


export function ProjectionCalculator({ investments }: ProjectionCalculatorProps) {
  // State for projection settings
  const [years, setYears] = useState(10)
  const [selectedInvestmentIds, setSelectedInvestmentIds] = useState<Set<string>>(
    new Set(investments.map((inv) => inv.id))
  )
  const [customRates, setCustomRates] = useState<Record<string, number>>({})

  // Calculate projections using compound interest formula
  const projectionData = useMemo((): ProjectionDataPoint[] => {
    const data: ProjectionDataPoint[] = []

    for (let year = 0; year <= years; year++) {
      const point: ProjectionDataPoint = { year, Total: 0 }
      let total = 0

      selectedInvestmentIds.forEach((id) => {
        const investment = investments.find((i) => i.id === id)
        if (!investment) return

        // Use custom rate if set, otherwise fall back to investment rate or default 7%
        const rate = customRates[investment.id] ?? (investment.interest_rate ? investment.interest_rate / 100 : 0.07)
        const value = investment.current_value * Math.pow(1 + rate, year)
        point[investment.name] = Math.round(value)
        total += value
      })

      point.Total = Math.round(total)
      data.push(point)
    }

    return data
  }, [investments, selectedInvestmentIds, customRates, years])

  // Calculate summary statistics
  const summaryStats = useMemo(() => {
    if (projectionData.length < 2) {
      return { currentValue: 0, projectedValue: 0, totalGain: 0, gainPercent: 0 }
    }

    const currentValue = projectionData[0].Total
    const projectedValue = projectionData[projectionData.length - 1].Total
    const totalGain = projectedValue - currentValue
    const gainPercent = currentValue > 0 ? (totalGain / currentValue) * 100 : 0

    return { currentValue, projectedValue, totalGain, gainPercent }
  }, [projectionData])

  // Get selected investments with their details
  const selectedInvestments = useMemo(() => {
    return investments
      .filter((inv) => selectedInvestmentIds.has(inv.id))
      .map((inv) => ({
        id: inv.id,
        name: inv.name,
        color: inv.color,
      }))
  }, [investments, selectedInvestmentIds])

  // Toggle investment selection
  const toggleInvestment = (id: string) => {
    setSelectedInvestmentIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  // Select/deselect all
  const selectAll = () => {
    setSelectedInvestmentIds(new Set(investments.map((inv) => inv.id)))
  }

  const selectNone = () => {
    setSelectedInvestmentIds(new Set())
  }

  // Update custom rate for an investment
  const updateCustomRate = (id: string, ratePercent: number) => {
    setCustomRates((prev) => ({
      ...prev,
      [id]: ratePercent / 100,
    }))
  }

  // Get effective rate for display
  const getEffectiveRate = (investment: Investment): number => {
    if (customRates[investment.id] !== undefined) {
      return customRates[investment.id] * 100
    }
    return investment.interest_rate ?? 7
  }

  if (investments.length === 0) {
    return null
  }

  return (
    <div className="relative">
      {/* Section header with editorial styling */}
      <div className="mb-8 flex items-end justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="h-1 w-4 rounded-full bg-muted-foreground/30" />
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
              Projection Calculator
            </span>
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            Future Growth
          </h2>
          <p className="text-sm text-muted-foreground">
            Model your portfolio growth with compound interest projections.
          </p>
        </div>

        {/* Decorative calculator icon */}
        <div className="hidden sm:flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-chart-1/10 to-chart-2/10 border border-border/30">
          <Calculator className="h-6 w-6 text-chart-1" />
        </div>
      </div>

      {/* Main content grid */}
      <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
        {/* Settings panel */}
        <div className="space-y-6">
          {/* Projection period card */}
          <div className="rounded-2xl border border-border/40 bg-gradient-to-br from-card/80 to-card/50 p-5">
            {/* Decorative accent line */}
            <div className="absolute left-0 top-0 h-1 w-full rounded-t-2xl bg-gradient-to-r from-chart-1 via-chart-2 to-chart-4 opacity-0" />

            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-chart-2/10">
                <Calendar className="h-4 w-4 text-chart-2" />
              </div>
              <div>
                <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                  Time Horizon
                </span>
                <p className="text-sm font-medium text-foreground">Projection Period</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Input
                  type="number"
                  min={1}
                  max={50}
                  value={years}
                  onChange={(e) => setYears(Math.max(1, Math.min(50, parseInt(e.target.value) || 1)))}
                  className="pr-12 font-mono text-lg font-semibold"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  years
                </span>
              </div>
            </div>

            {/* Quick select buttons */}
            <div className="mt-3 flex gap-2">
              {[5, 10, 20, 30].map((y) => (
                <button
                  key={y}
                  onClick={() => setYears(y)}
                  className={cn(
                    'flex-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition-all duration-200',
                    years === y
                      ? 'border-chart-2 bg-chart-2/10 text-chart-2'
                      : 'border-border/40 text-muted-foreground hover:border-border hover:bg-muted/30'
                  )}
                >
                  {y}y
                </button>
              ))}
            </div>
          </div>

          {/* Investment selection card */}
          <div className="rounded-2xl border border-border/40 bg-gradient-to-br from-card/80 to-card/50 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-chart-4/10">
                  <TrendingUp className="h-4 w-4 text-chart-4" />
                </div>
                <div>
                  <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                    Portfolio Selection
                  </span>
                  <p className="text-sm font-medium text-foreground">Investments</p>
                </div>
              </div>

              {/* Select all/none buttons */}
              <div className="flex gap-1.5">
                <button
                  onClick={selectAll}
                  className="rounded-md border border-border/40 px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted/50"
                >
                  All
                </button>
                <button
                  onClick={selectNone}
                  className="rounded-md border border-border/40 px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted/50"
                >
                  None
                </button>
              </div>
            </div>

            {/* Investment list */}
            <div className="space-y-3">
              {investments.map((investment) => {
                const isSelected = selectedInvestmentIds.has(investment.id)
                const effectiveRate = getEffectiveRate(investment)

                return (
                  <div
                    key={investment.id}
                    className={cn(
                      'rounded-xl border p-3 transition-all duration-200',
                      isSelected
                        ? 'border-border/60 bg-muted/30'
                        : 'border-transparent opacity-60 hover:opacity-80'
                    )}
                  >
                    <div className="flex items-start gap-3">
                      {/* Checkbox with color indicator */}
                      <div className="mt-0.5 flex items-center gap-2">
                        <div
                          className="h-3 w-1 rounded-full transition-opacity"
                          style={{
                            backgroundColor: investment.color,
                            opacity: isSelected ? 1 : 0.3,
                          }}
                        />
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleInvestment(investment.id)}
                          className="mt-0"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <Label
                            htmlFor={investment.id}
                            className={cn(
                              'cursor-pointer text-sm font-medium truncate',
                              isSelected ? 'text-foreground' : 'text-muted-foreground'
                            )}
                            onClick={() => toggleInvestment(investment.id)}
                          >
                            {investment.name}
                          </Label>
                          <span className="text-xs text-muted-foreground whitespace-nowrap">
                            {formatCurrency(investment.current_value)}
                          </span>
                        </div>

                        {/* Rate input - only show when selected */}
                        {isSelected && (
                          <div className="mt-2 flex items-center gap-2">
                            <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                              Rate:
                            </span>
                            <div className="relative flex-1 max-w-[100px]">
                              <Input
                                type="number"
                                step="0.1"
                                min={0}
                                max={50}
                                value={effectiveRate}
                                onChange={(e) =>
                                  updateCustomRate(
                                    investment.id,
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                                className="h-7 pr-6 text-xs font-mono"
                              />
                              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground">
                                %
                              </span>
                            </div>
                            <span className="text-[10px] text-muted-foreground">annual</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Chart and results panel */}
        <div className="space-y-6">
          {/* Summary cards - editorial magazine style */}
          <div className="grid gap-4 sm:grid-cols-3">
            {/* Current Value */}
            <div className="rounded-xl border border-border/40 bg-gradient-to-br from-card/80 to-card/50 p-4">
              <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                Current Value
              </span>
              <p className="mt-1 text-xl font-bold tracking-tight text-foreground">
                {formatCurrency(summaryStats.currentValue)}
              </p>
              <p className="mt-1 text-[10px] text-muted-foreground">
                Selected investments
              </p>
            </div>

            {/* Projected Value */}
            <div className="rounded-xl border border-border/40 bg-gradient-to-br from-chart-1/5 to-chart-2/5 p-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                  Projected Value
                </span>
                <Sparkles className="h-3.5 w-3.5 text-chart-1" />
              </div>
              <p className="mt-1 text-xl font-bold tracking-tight text-chart-1">
                {formatCurrency(summaryStats.projectedValue)}
              </p>
              <p className="mt-1 text-[10px] text-muted-foreground">
                In {years} year{years !== 1 ? 's' : ''}
              </p>
            </div>

            {/* Total Gain */}
            <div className="rounded-xl border border-border/40 bg-gradient-to-br from-emerald-500/5 to-emerald-600/5 p-4">
              <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                Projected Gain
              </span>
              <p className="mt-1 text-xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
                +{formatCurrency(summaryStats.totalGain)}
              </p>
              <p className="mt-1 text-[10px] font-medium text-emerald-600/80 dark:text-emerald-400/80">
                +{summaryStats.gainPercent.toFixed(1)}% growth
              </p>
            </div>
          </div>

          {/* Chart container with editorial styling */}
          <div className="relative overflow-hidden rounded-2xl border border-border/40 bg-gradient-to-br from-card/80 to-card/50 p-6">
            {/* Decorative pattern overlay */}
            <div className="pointer-events-none absolute inset-0 opacity-[0.015]">
              <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <pattern id="projGrid" width="10" height="10" patternUnits="userSpaceOnUse">
                  <path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" strokeWidth="0.5" />
                </pattern>
                <rect width="100" height="100" fill="url(#projGrid)" />
              </svg>
            </div>

            {/* Chart header */}
            <div className="relative mb-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                  Growth Projection
                </span>
                <p className="text-sm font-medium text-foreground">
                  {years}-Year Compound Growth
                </p>
              </div>

              <div className="hidden sm:block text-right">
                <span className="text-[10px] text-muted-foreground">
                  {selectedInvestments.length} investment{selectedInvestments.length !== 1 ? 's' : ''} selected
                </span>
              </div>
            </div>

            {/* The chart */}
            <div className="relative">
              <ProjectionChart
                data={projectionData}
                selectedInvestments={selectedInvestments}
              />
            </div>

            {/* Chart footer note */}
            <div className="relative mt-4 border-t border-border/30 pt-3">
              <p className="text-[10px] text-muted-foreground/70">
                Projections assume annual compound interest. Actual returns may vary.
                Past performance does not guarantee future results.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
