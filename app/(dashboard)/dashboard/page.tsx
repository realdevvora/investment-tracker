import { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { format, subDays } from 'date-fns'
import { GoalsSummary } from '@/components/dashboard/goals-summary'
import { StreakWidget } from '@/components/dashboard/streak-widget'
import { PortfolioWidget } from '@/components/dashboard/portfolio-widget'
import { RecentActivity } from '@/components/dashboard/recent-activity'

export const metadata: Metadata = {
  title: 'Dashboard | Goal Helper',
  description: 'Your personal dashboard for tracking goals and finances',
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch all data in parallel for performance
  const thirtyDaysAgo = format(subDays(new Date(), 30), 'yyyy-MM-dd')

  const [goalsResult, investmentsResult, entriesResult] = await Promise.all([
    supabase
      .from('goals')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('investments')
      .select('*')
      .eq('user_id', user.id)
      .order('current_value', { ascending: false }),
    supabase
      .from('goal_entries')
      .select('*')
      .eq('user_id', user.id)
      .gte('entry_date', thirtyDaysAgo)
      .order('entry_date', { ascending: false }),
  ])

  const goals = goalsResult.data || []
  const investments = investmentsResult.data || []
  const entries = entriesResult.data || []

  const displayName = user.email?.split('@')[0] || 'there'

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

        {/* Widgets grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Goals Summary - spans full width on small screens */}
          <div className="md:col-span-1">
            <GoalsSummary goals={goals} />
          </div>

          {/* Streak Widget */}
          <div className="md:col-span-1">
            <StreakWidget goals={goals} entries={entries} />
          </div>

          {/* Portfolio Widget */}
          <div className="md:col-span-2 lg:col-span-1">
            <PortfolioWidget investments={investments} />
          </div>

          {/* Recent Activity - full width */}
          <div className="md:col-span-2 lg:col-span-3">
            <RecentActivity goals={goals} entries={entries} />
          </div>
        </div>
      </div>
    </div>
  )
}
