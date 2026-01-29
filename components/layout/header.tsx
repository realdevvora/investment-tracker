'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import {
  User,
  LogOut,
  Settings,
  Bell,
  Search,
  ChevronDown,
} from 'lucide-react'

import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface HeaderProps {
  user: {
    email?: string
    id: string
  }
}

export function Header({ user }: HeaderProps) {
  const router = useRouter()
  const [isSigningOut, setIsSigningOut] = React.useState(false)

  const handleSignOut = async () => {
    setIsSigningOut(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  // Extract display name from email
  const displayName = user.email?.split('@')[0] || 'User'
  const initials = displayName
    .split(/[._-]/)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/40 bg-background/95 px-6 backdrop-blur-sm">
      {/* Left section - Page context */}
      <div className="flex items-center gap-4">
        <div className="hidden items-center gap-2 rounded-lg border border-border/50 bg-muted/30 px-3 py-1.5 md:flex">
          <Search className="h-3.5 w-3.5 text-muted-foreground/60" />
          <span className="text-xs text-muted-foreground/60">
            Search
          </span>
          <kbd className="ml-4 hidden rounded border border-border/50 bg-background px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground lg:inline-block">
            /
          </kbd>
        </div>
      </div>

      {/* Center - Decorative element */}
      <div className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-3 lg:flex">
        <div className="h-px w-12 bg-gradient-to-r from-transparent via-border to-transparent" />
        <div className="h-1.5 w-1.5 rounded-full bg-border" />
        <div className="h-px w-12 bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>

      {/* Right section */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <Button
          variant="ghost"
          size="icon"
          className="relative h-9 w-9 rounded-lg hover:bg-muted/50"
        >
          <Bell className="h-4 w-4 text-muted-foreground" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-chart-1" />
          <span className="sr-only">Notifications</span>
        </Button>

        {/* Divider */}
        <div className="h-6 w-px bg-border/50" />

        {/* User dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="group flex h-auto items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-muted/50"
            >
              {/* Avatar */}
              <div className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg bg-foreground transition-transform duration-200 group-hover:scale-105">
                <span className="text-xs font-semibold text-background">
                  {initials}
                </span>
                {/* Online indicator */}
                <div className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-background bg-chart-2" />
              </div>

              {/* User info */}
              <div className="hidden flex-col items-start md:flex">
                <span className="text-sm font-medium capitalize text-foreground">
                  {displayName}
                </span>
                <span className="text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                  Free Plan
                </span>
              </div>

              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            className="w-56 rounded-lg border-border/50 bg-popover/95 p-1.5 shadow-lg backdrop-blur-sm"
            sideOffset={8}
          >
            <DropdownMenuLabel className="px-2 py-1.5">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium capitalize">{displayName}</p>
                <p className="text-xs text-muted-foreground">{user.email}</p>
              </div>
            </DropdownMenuLabel>

            <DropdownMenuSeparator className="my-1.5 bg-border/50" />

            <DropdownMenuGroup>
              <DropdownMenuItem className="gap-3 rounded-md px-2 py-2 cursor-pointer">
                <User className="h-4 w-4" />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                className="gap-3 rounded-md px-2 py-2 cursor-pointer"
                onClick={() => router.push('/settings')}
              >
                <Settings className="h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>

            <DropdownMenuSeparator className="my-1.5 bg-border/50" />

            <DropdownMenuItem
              className="gap-3 rounded-md px-2 py-2 cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive"
              onClick={handleSignOut}
              disabled={isSigningOut}
            >
              <LogOut className="h-4 w-4" />
              <span>{isSigningOut ? 'Signing out...' : 'Sign out'}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
