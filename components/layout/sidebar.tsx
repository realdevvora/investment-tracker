'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Target,
  Calendar,
  TrendingUp,
  Settings,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/goals', label: 'Goals', icon: Target },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
  { href: '/finances', label: 'Finances', icon: TrendingUp },
  { href: '/settings', label: 'Settings', icon: Settings },
]

interface SidebarProps {
  className?: string
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname()

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-border/40 bg-sidebar',
        className
      )}
    >
      {/* Logo Section */}
      <div className="flex h-16 items-center border-b border-border/40 px-6">
        <Link href="/dashboard" className="group flex items-center gap-3">
          <div className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg bg-foreground transition-transform duration-300 group-hover:scale-105">
            {/* Decorative corner accent */}
            <div className="absolute -right-1 -top-1 h-3 w-3 bg-background/20" />
            <span className="relative text-lg font-bold text-background">G</span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold tracking-tight text-foreground">
              Goal Helper
            </span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Track & Achieve
            </span>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-6">
        <div className="mb-4 px-3">
          <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground/60">
            Navigation
          </span>
        </div>
        {navItems.map((item, index) => {
          const isActive = pathname === item.href
          const Icon = item.icon

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-foreground text-background'
                  : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
              )}
              style={{
                animationDelay: `${index * 50}ms`,
              }}
            >
              {/* Active indicator line */}
              {isActive && (
                <div className="absolute -left-3 top-1/2 h-6 w-0.5 -translate-y-1/2 rounded-full bg-foreground" />
              )}

              <Icon
                className={cn(
                  'h-4 w-4 transition-transform duration-200',
                  !isActive && 'group-hover:scale-110'
                )}
              />
              <span className="tracking-wide">{item.label}</span>

              {/* Hover accent */}
              {!isActive && (
                <div className="absolute right-3 h-1 w-1 rounded-full bg-foreground opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
              )}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-border/40 p-4">
        <div className="rounded-lg bg-muted/30 p-4">
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-1.5 rounded-full bg-chart-2" />
            <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
              Quick Tip
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground/80">
            Set achievable milestones to stay motivated on your journey.
          </p>
        </div>
      </div>

      {/* Decorative geometric accent */}
      <div className="pointer-events-none absolute bottom-24 right-0 opacity-[0.02]">
        <svg width="120" height="120" viewBox="0 0 120 120" fill="currentColor">
          <rect x="0" y="0" width="50" height="50" />
          <rect x="60" y="60" width="50" height="50" />
          <rect x="60" y="0" width="50" height="50" />
        </svg>
      </div>
    </aside>
  )
}
