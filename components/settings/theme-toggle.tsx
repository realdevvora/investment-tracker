'use client'

import * as React from 'react'
import { useTheme } from 'next-themes'
import { Moon, Sun } from 'lucide-react'
import { cn } from '@/lib/utils'

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  // Prevent hydration mismatch
  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="flex h-11 w-[180px] items-center rounded-full border border-border/40 bg-muted/20 p-1">
        <div className="h-9 w-[86px] rounded-full bg-muted/40" />
      </div>
    )
  }

  const currentTheme = theme === 'system' ? resolvedTheme : theme

  return (
    <div className="relative flex items-center rounded-full border border-border/40 bg-muted/20 p-1 shadow-sm">
      {/* Sliding indicator */}
      <div
        className={cn(
          'absolute h-9 w-[86px] rounded-full bg-foreground transition-all duration-300 ease-out',
          currentTheme === 'dark' ? 'left-[calc(50%+2px)]' : 'left-1'
        )}
      />

      {/* Light button */}
      <button
        type="button"
        onClick={() => setTheme('light')}
        className={cn(
          'relative z-10 flex h-9 w-[86px] items-center justify-center gap-2 rounded-full text-sm font-medium transition-colors duration-300',
          currentTheme === 'light'
            ? 'text-background'
            : 'text-muted-foreground hover:text-foreground'
        )}
        aria-label="Switch to light theme"
      >
        <Sun className="h-4 w-4" />
        <span className="tracking-wide">Light</span>
      </button>

      {/* Dark button */}
      <button
        type="button"
        onClick={() => setTheme('dark')}
        className={cn(
          'relative z-10 flex h-9 w-[86px] items-center justify-center gap-2 rounded-full text-sm font-medium transition-colors duration-300',
          currentTheme === 'dark'
            ? 'text-background'
            : 'text-muted-foreground hover:text-foreground'
        )}
        aria-label="Switch to dark theme"
      >
        <Moon className="h-4 w-4" />
        <span className="tracking-wide">Dark</span>
      </button>
    </div>
  )
}
