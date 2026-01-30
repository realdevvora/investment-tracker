import { Metadata } from 'next'
import { Settings, Palette, Bell, Shield, User } from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { ThemeToggle } from '@/components/settings/theme-toggle'

export const metadata: Metadata = {
  title: 'Settings | Goal Helper',
  description: 'Customize your Goal Helper experience',
}

export default function SettingsPage() {
  return (
    <div className="relative">
      {/* Decorative background elements */}
      <div className="pointer-events-none absolute right-0 top-0 h-96 w-96 opacity-[0.02]">
        <svg viewBox="0 0 200 200" fill="currentColor">
          <circle cx="100" cy="100" r="80" />
          <rect x="140" y="20" width="40" height="40" />
          <rect x="20" y="140" width="30" height="30" />
        </svg>
      </div>

      {/* Subtle grid pattern */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.015]">
        <svg width="100%" height="100%">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="relative p-8 lg:p-12">
        {/* Header section */}
        <div className="mb-10 max-w-2xl">
          <div className="mb-6 flex items-center gap-2">
            <div className="h-1 w-8 rounded-full bg-foreground" />
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
              Settings
            </span>
          </div>

          <h1 className="mb-3 text-3xl font-semibold tracking-tight text-foreground">
            Settings
          </h1>
          <p className="text-muted-foreground">
            Customize your experience and manage your preferences.
          </p>
        </div>

        {/* Settings cards container */}
        <div className="max-w-2xl space-y-6">
          {/* Appearance Card */}
          <Card className="group relative overflow-hidden border-border/40 transition-all duration-300 hover:border-border/60 hover:shadow-md">
            {/* Card accent line */}
            <div className="absolute left-0 top-0 h-full w-0.5 bg-gradient-to-b from-chart-1/40 via-chart-2/40 to-chart-3/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted/50 transition-colors duration-200 group-hover:bg-muted">
                  <Palette className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <CardTitle className="text-base">Appearance</CardTitle>
                  <CardDescription className="text-xs">
                    Customize how the app looks
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Theme setting */}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <p className="font-medium text-foreground">Theme</p>
                  <p className="text-sm text-muted-foreground">
                    Select your preferred color scheme
                  </p>
                </div>
                <ThemeToggle />
              </div>

              {/* Divider */}
              <div className="h-px bg-border/40" />

              {/* Additional appearance options (coming soon) */}
              <div className="flex items-center justify-between opacity-50">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-foreground">Compact Mode</p>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                      Soon
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Reduce spacing for a denser layout
                  </p>
                </div>
                <div className="h-6 w-11 rounded-full bg-muted/50" />
              </div>
            </CardContent>
          </Card>

          {/* Notifications Card - Coming Soon */}
          <SettingsCardPlaceholder
            icon={Bell}
            title="Notifications"
            description="Configure alerts and reminders"
          />

          {/* Account Card - Coming Soon */}
          <SettingsCardPlaceholder
            icon={User}
            title="Account"
            description="Manage your profile and preferences"
          />

          {/* Privacy Card - Coming Soon */}
          <SettingsCardPlaceholder
            icon={Shield}
            title="Privacy & Security"
            description="Control your data and security settings"
          />
        </div>

        {/* Footer note */}
        <div className="mt-12 max-w-2xl">
          <div className="flex items-start gap-3 rounded-lg border border-border/30 bg-muted/20 p-4">
            <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-muted/50">
              <Settings className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">
                More settings coming soon
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                We are continuously improving Goal Helper. Additional customization
                options will be available in future updates.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function SettingsCardPlaceholder({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType
  title: string
  description: string
}) {
  return (
    <Card className="border-border/30 opacity-60 transition-opacity duration-200 hover:opacity-75">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted/30">
              <Icon className="h-5 w-5 text-muted-foreground/60" />
            </div>
            <div>
              <CardTitle className="text-base">{title}</CardTitle>
              <CardDescription className="text-xs">{description}</CardDescription>
            </div>
          </div>
          <span className="rounded-full bg-muted/50 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Coming Soon
          </span>
        </div>
      </CardHeader>
    </Card>
  )
}
