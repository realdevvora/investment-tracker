'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import { cn } from '@/lib/utils'

interface ProjectionDataPoint {
  year: number
  Total: number
  [key: string]: number
}

interface InvestmentSelection {
  id: string
  name: string
  color: string
}

interface ProjectionChartProps {
  data: ProjectionDataPoint[]
  selectedInvestments: InvestmentSelection[]
  className?: string
}

function formatCurrencyCompact(value: number): string {
  if (value >= 1000000) {
    return `$${(value / 1000000).toFixed(1)}M`
  }
  if (value >= 1000) {
    return `$${(value / 1000).toFixed(0)}K`
  }
  return `$${value}`
}

function formatCurrencyFull(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

// Custom tooltip component with editorial styling
function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean
  payload?: Array<{ name: string; value: number; color: string }>
  label?: number
}) {
  if (!active || !payload || !payload.length) return null

  return (
    <div className="rounded-xl border border-border/60 bg-card/95 p-4 shadow-lg backdrop-blur-sm">
      {/* Year header with editorial styling */}
      <div className="mb-3 flex items-center gap-2 border-b border-border/40 pb-2">
        <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
          Year
        </span>
        <span className="font-mono text-sm font-semibold text-foreground">
          {label}
        </span>
      </div>

      {/* Values list */}
      <div className="space-y-2">
        {payload.map((entry, index) => (
          <div
            key={index}
            className={cn(
              'flex items-center justify-between gap-6',
              entry.name === 'Total' && 'border-t border-dashed border-border/40 pt-2 mt-2'
            )}
          >
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  'h-2.5 w-2.5 rounded-full',
                  entry.name === 'Total' && 'ring-2 ring-offset-1 ring-offset-card ring-indigo-500/30'
                )}
                style={{ backgroundColor: entry.color }}
              />
              <span
                className={cn(
                  'text-xs',
                  entry.name === 'Total'
                    ? 'font-semibold text-foreground'
                    : 'text-muted-foreground'
                )}
              >
                {entry.name}
              </span>
            </div>
            <span
              className={cn(
                'font-mono text-sm',
                entry.name === 'Total'
                  ? 'font-bold text-foreground'
                  : 'font-medium text-foreground'
              )}
            >
              {formatCurrencyFull(entry.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

// Custom legend with editorial styling
function CustomLegend({
  payload,
}: {
  payload?: Array<{ value: string; color: string }>
}) {
  if (!payload) return null

  return (
    <div className="mt-4 flex flex-wrap items-center justify-center gap-4 border-t border-border/30 pt-4">
      {payload.map((entry, index) => (
        <div key={index} className="flex items-center gap-2">
          <div
            className={cn(
              'h-3 w-3 rounded-sm',
              entry.value === 'Total' && 'ring-1 ring-offset-1 ring-offset-background ring-border'
            )}
            style={{
              backgroundColor: entry.color,
              ...(entry.value === 'Total' && {
                background: `repeating-linear-gradient(45deg, ${entry.color}, ${entry.color} 2px, transparent 2px, transparent 4px)`,
              }),
            }}
          />
          <span
            className={cn(
              'text-xs',
              entry.value === 'Total'
                ? 'font-semibold text-foreground'
                : 'text-muted-foreground'
            )}
          >
            {entry.value}
          </span>
        </div>
      ))}
    </div>
  )
}

export function ProjectionChart({
  data,
  selectedInvestments,
  className,
}: ProjectionChartProps) {
  if (data.length === 0) {
    return (
      <div className={cn('flex h-[400px] items-center justify-center', className)}>
        <p className="text-sm text-muted-foreground">
          Select investments to see projections
        </p>
      </div>
    )
  }

  // Calculate current year position for reference line
  const currentYearData = data.find((d) => d.year === 0)

  return (
    <div className={cn('relative', className)}>
      {/* Editorial accent - corner flourish */}
      <div className="pointer-events-none absolute -right-2 -top-2 h-16 w-16 opacity-[0.03]">
        <svg viewBox="0 0 64 64" fill="currentColor">
          <path d="M0 0 L64 0 L64 4 L4 4 L4 64 L0 64 Z" />
        </svg>
      </div>

      <ResponsiveContainer width="100%" height={400}>
        <LineChart
          data={data}
          margin={{ top: 20, right: 30, left: 20, bottom: 10 }}
        >
          {/* Grid with subtle editorial styling */}
          <CartesianGrid
            strokeDasharray="2 4"
            stroke="currentColor"
            opacity={0.08}
            vertical={false}
          />

          {/* X Axis - Years */}
          <XAxis
            dataKey="year"
            tick={{ fontSize: 11, fill: 'currentColor' }}
            tickLine={false}
            axisLine={{ stroke: 'currentColor', opacity: 0.15 }}
            tickFormatter={(value) => (value === 0 ? 'Now' : `+${value}y`)}
            interval="preserveStartEnd"
            className="text-muted-foreground"
          />

          {/* Y Axis - Currency */}
          <YAxis
            tick={{ fontSize: 11, fill: 'currentColor' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={formatCurrencyCompact}
            width={70}
            className="text-muted-foreground"
          />

          {/* Reference line at current year */}
          {currentYearData && (
            <ReferenceLine
              x={0}
              stroke="currentColor"
              strokeDasharray="4 4"
              opacity={0.3}
              label={{
                value: 'Today',
                position: 'top',
                fill: 'currentColor',
                fontSize: 10,
                opacity: 0.6,
              }}
            />
          )}

          {/* Custom Tooltip */}
          <Tooltip
            content={<CustomTooltip />}
            cursor={{
              stroke: 'currentColor',
              strokeDasharray: '4 4',
              opacity: 0.2,
            }}
          />

          {/* Custom Legend */}
          <Legend content={<CustomLegend />} />

          {/* Individual investment lines */}
          {selectedInvestments.map((inv) => (
            <Line
              key={inv.id}
              type="monotone"
              dataKey={inv.name}
              stroke={inv.color}
              strokeWidth={2}
              dot={false}
              activeDot={{
                r: 5,
                strokeWidth: 2,
                stroke: inv.color,
                fill: 'var(--background)',
              }}
            />
          ))}

          {/* Total line - dashed and prominent */}
          {selectedInvestments.length > 0 && (
            <Line
              type="monotone"
              dataKey="Total"
              stroke="oklch(0.6 0.2 270)"
              strokeWidth={2.5}
              strokeDasharray="6 4"
              dot={false}
              activeDot={{
                r: 6,
                strokeWidth: 3,
                stroke: 'oklch(0.6 0.2 270)',
                fill: 'var(--background)',
              }}
            />
          )}
        </LineChart>
      </ResponsiveContainer>

      {/* Editorial accent - bottom flourish */}
      <div className="pointer-events-none absolute -bottom-2 -left-2 h-16 w-16 rotate-180 opacity-[0.03]">
        <svg viewBox="0 0 64 64" fill="currentColor">
          <path d="M0 0 L64 0 L64 4 L4 4 L4 64 L0 64 Z" />
        </svg>
      </div>
    </div>
  )
}
