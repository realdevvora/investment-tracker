import { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import {
  Target,
  TrendingUp,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export const metadata: Metadata = {
  title: 'Dashboard | Goal Helper',
  description: 'Your personal dashboard for tracking goals and finances',
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const displayName = user?.email?.split('@')[0] || 'there'

  return (
    <div className="relative">
      {/* Decorative background elements */}
      <div className="pointer-events-none absolute right-0 top-0 h-96 w-96 opacity-[0.02]">
        <svg viewBox="0 0 200 200" fill="currentColor">
          <rect x="0" y="0" width="80" height="80" />
          <rect x="100" y="20" width="60" height="60" />
          <rect x="40" y="100" width="70" height="70" />
          <rect x="130" y="110" width="50" height="50" />
        </svg>
      </div>

      <div className="p-8 lg:p-12">
        {/* Header section */}
        <div className="mb-12 space-y-2">
          <div className="flex items-center gap-2">
            <div className="h-1 w-8 rounded-full bg-foreground" />
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
              Overview
            </span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            Welcome back, <span className="capitalize">{displayName}</span>
          </h1>
          <p className="text-muted-foreground">
            Here&apos;s what&apos;s happening with your goals and finances.
          </p>
        </div>

        {/* Stats grid */}
        <div className="mb-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Active Goals"
            value="0"
            description="Goals in progress"
            icon={Target}
            trend={null}
          />
          <StatsCard
            title="Completion Rate"
            value="0%"
            description="Goals completed"
            icon={ArrowUpRight}
            trend={null}
          />
          <StatsCard
            title="This Month"
            value="$0"
            description="Net savings"
            icon={TrendingUp}
            trend={null}
          />
          <StatsCard
            title="Upcoming"
            value="0"
            description="Tasks this week"
            icon={Calendar}
            trend={null}
          />
        </div>

        {/* Content grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Recent Activity */}
          <Card className="lg:col-span-2 border-border/40 bg-card/50">
            <CardHeader className="border-b border-border/40 pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
                  Recent Activity
                </CardTitle>
                <button className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                  View all
                </button>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="mb-4 rounded-full bg-muted/50 p-4">
                  <Target className="h-6 w-6 text-muted-foreground/50" />
                </div>
                <p className="text-sm text-muted-foreground">
                  No activity yet. Start by creating your first goal!
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="border-border/40 bg-card/50">
            <CardHeader className="border-b border-border/40 pb-4">
              <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-3">
                <QuickActionButton
                  label="Create Goal"
                  description="Set a new objective"
                  href="/goals"
                />
                <QuickActionButton
                  label="Add Transaction"
                  description="Track your finances"
                  href="/finances"
                />
                <QuickActionButton
                  label="View Calendar"
                  description="Check upcoming tasks"
                  href="/calendar"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

interface StatsCardProps {
  title: string
  value: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  trend: 'up' | 'down' | null
}

function StatsCard({ title, value, description, icon: Icon, trend }: StatsCardProps) {
  return (
    <Card className="group relative overflow-hidden border-border/40 bg-card/50 transition-all duration-300 hover:border-border/60 hover:shadow-sm">
      {/* Decorative corner */}
      <div className="absolute -right-2 -top-2 h-8 w-8 bg-foreground/[0.02] transition-all duration-300 group-hover:bg-foreground/[0.04]" />

      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
              {title}
            </p>
            <p className="text-2xl font-semibold tracking-tight text-foreground">
              {value}
            </p>
          </div>
          <div className="rounded-lg bg-muted/50 p-2 transition-colors duration-300 group-hover:bg-muted">
            <Icon className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2">
          {trend === 'up' && (
            <ArrowUpRight className="h-3 w-3 text-chart-2" />
          )}
          {trend === 'down' && (
            <ArrowDownRight className="h-3 w-3 text-destructive" />
          )}
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </CardContent>
    </Card>
  )
}

interface QuickActionButtonProps {
  label: string
  description: string
  href: string
}

function QuickActionButton({ label, description, href }: QuickActionButtonProps) {
  return (
    <a
      href={href}
      className="group flex items-center justify-between rounded-lg border border-border/40 bg-background/50 p-4 transition-all duration-200 hover:border-border hover:bg-muted/30"
    >
      <div>
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
    </a>
  )
}
