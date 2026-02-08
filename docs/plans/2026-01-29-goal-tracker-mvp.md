# Goal & Financial Tracker MVP Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a personal tracking app combining goal/habit tracking with financial projections, featuring calendar views and dashboard analytics.

**Architecture:** Next.js 14 App Router with Supabase for auth + database. Server components for data fetching, client components for interactivity. Row-level security ensures users only see their own data.

**Tech Stack:** Next.js 14, TypeScript, Supabase (Auth + PostgreSQL), Tailwind CSS, shadcn/ui, Recharts for visualizations, date-fns for date handling.

---

## Phase 1: Project Foundation

### Task 1: Initialize Next.js Project

**Files:**
- Create: `package.json`
- Create: `next.config.js`
- Create: `tsconfig.json`
- Create: `tailwind.config.ts`
- Create: `app/layout.tsx`
- Create: `app/page.tsx`

**Step 1: Create Next.js project with TypeScript and Tailwind**

Run:
```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir=false --import-alias="@/*" --use-npm
```
Expected: Project scaffolded with all config files

**Step 2: Verify the dev server runs**

Run: `npm run dev`
Expected: Server starts on http://localhost:3000

**Step 3: Commit**

```bash
git init
git add .
git commit -m "chore: initialize next.js project with typescript and tailwind"
```

---

### Task 2: Install and Configure shadcn/ui

**Files:**
- Modify: `tailwind.config.ts`
- Create: `components.json`
- Create: `lib/utils.ts`
- Create: `app/globals.css` (modify existing)

**Step 1: Initialize shadcn/ui**

Run:
```bash
npx shadcn@latest init
```
When prompted:
- Style: Default
- Base color: Slate
- CSS variables: Yes

Expected: `components.json` created, `globals.css` updated

**Step 2: Add essential components**

Run:
```bash
npx shadcn@latest add button card input label tabs calendar dialog dropdown-menu form toast
```
Expected: Components added to `components/ui/`

**Step 3: Verify components work**

Modify `app/page.tsx`:
```tsx
import { Button } from "@/components/ui/button"

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1 className="text-4xl font-bold mb-8">Goal Tracker</h1>
      <Button>Get Started</Button>
    </main>
  )
}
```

Run: `npm run dev`
Expected: Page renders with styled button

**Step 4: Commit**

```bash
git add .
git commit -m "chore: configure shadcn/ui with base components"
```

---

### Task 3: Set Up Supabase Project

**Files:**
- Create: `.env.local`
- Create: `lib/supabase/client.ts`
- Create: `lib/supabase/server.ts`
- Create: `lib/supabase/middleware.ts`
- Modify: `middleware.ts`

**Step 1: Install Supabase packages**

Run:
```bash
npm install @supabase/supabase-js @supabase/ssr
```

**Step 2: Create environment file**

Create `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

Note: User must create Supabase project at https://supabase.com and fill in values

**Step 3: Create browser client**

Create `lib/supabase/client.ts`:
```typescript
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

**Step 4: Create server client**

Create `lib/supabase/server.ts`:
```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing sessions.
          }
        },
      },
    }
  )
}
```

**Step 5: Create middleware helper**

Create `lib/supabase/middleware.ts`:
```typescript
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  await supabase.auth.getUser()

  return supabaseResponse
}
```

**Step 6: Create middleware**

Create `middleware.ts`:
```typescript
import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function middleware(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
```

**Step 7: Commit**

```bash
echo ".env.local" >> .gitignore
git add .
git commit -m "feat: configure supabase client for browser and server"
```

---

### Task 4: Implement Authentication UI

**Files:**
- Create: `app/(auth)/login/page.tsx`
- Create: `app/(auth)/signup/page.tsx`
- Create: `app/(auth)/auth/callback/route.ts`
- Create: `components/auth/login-form.tsx`
- Create: `components/auth/signup-form.tsx`

**Step 1: Write test for login form rendering**

Create `__tests__/components/auth/login-form.test.tsx`:
```typescript
import { render, screen } from '@testing-library/react'
import { LoginForm } from '@/components/auth/login-form'

describe('LoginForm', () => {
  it('renders email and password inputs', () => {
    render(<LoginForm />)
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
  })
})
```

**Step 2: Install testing dependencies**

Run:
```bash
npm install -D jest @testing-library/react @testing-library/jest-dom jest-environment-jsdom @types/jest
```

Create `jest.config.js`:
```javascript
const nextJest = require('next/jest')

const createJestConfig = nextJest({
  dir: './',
})

const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jest-environment-jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
}

module.exports = createJestConfig(customJestConfig)
```

Create `jest.setup.js`:
```javascript
import '@testing-library/jest-dom'
```

Add to `package.json` scripts:
```json
"test": "jest",
"test:watch": "jest --watch"
```

**Step 3: Run test to verify it fails**

Run: `npm test`
Expected: FAIL - LoginForm not found

**Step 4: Create login form component**

Create `components/auth/login-form.tsx`:
```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    router.push('/dashboard')
    router.refresh()
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Sign In</CardTitle>
        <CardDescription>Enter your credentials to access your account</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
```

**Step 5: Run test to verify it passes**

Run: `npm test`
Expected: PASS

**Step 6: Create login page**

Create `app/(auth)/login/page.tsx`:
```typescript
import { LoginForm } from '@/components/auth/login-form'
import Link from 'next/link'

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4">
      <LoginForm />
      <p className="mt-4 text-sm text-muted-foreground">
        Don't have an account?{' '}
        <Link href="/signup" className="text-primary hover:underline">
          Sign up
        </Link>
      </p>
    </main>
  )
}
```

**Step 7: Create signup form component**

Create `components/auth/signup-form.tsx`:
```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function SignupForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    const supabase = createClient()
    const { error } = await supabase.auth.signUp({
      email,
      password,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    router.push('/login?message=Check your email to confirm your account')
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Create Account</CardTitle>
        <CardDescription>Enter your details to create a new account</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm Password</Label>
            <Input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Creating account...' : 'Sign Up'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
```

**Step 8: Create signup page**

Create `app/(auth)/signup/page.tsx`:
```typescript
import { SignupForm } from '@/components/auth/signup-form'
import Link from 'next/link'

export default function SignupPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4">
      <SignupForm />
      <p className="mt-4 text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href="/login" className="text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </main>
  )
}
```

**Step 9: Create auth callback route**

Create `app/(auth)/auth/callback/route.ts`:
```typescript
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/dashboard'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  return NextResponse.redirect(`${origin}/login?message=Could not authenticate`)
}
```

**Step 10: Commit**

```bash
git add .
git commit -m "feat: add authentication UI with login and signup forms"
```

---

### Task 5: Create Protected Dashboard Layout

**Files:**
- Create: `app/(dashboard)/layout.tsx`
- Create: `app/(dashboard)/dashboard/page.tsx`
- Create: `components/layout/sidebar.tsx`
- Create: `components/layout/header.tsx`

**Step 1: Create sidebar component**

Create `components/layout/sidebar.tsx`:
```typescript
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Target,
  Calendar,
  TrendingUp,
  Settings
} from 'lucide-react'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/goals', label: 'Goals', icon: Target },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
  { href: '/finances', label: 'Finances', icon: TrendingUp },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 border-r bg-card h-screen sticky top-0">
      <div className="p-6">
        <h1 className="text-xl font-bold">Goal Tracker</h1>
      </div>
      <nav className="px-3">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
```

**Step 2: Install lucide-react**

Run:
```bash
npm install lucide-react
```

**Step 3: Create header component**

Create `components/layout/header.tsx`:
```typescript
'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { User } from 'lucide-react'

interface HeaderProps {
  userEmail: string
}

export function Header({ userEmail }: HeaderProps) {
  const router = useRouter()

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <header className="border-b bg-card px-6 py-4 flex justify-between items-center">
      <div />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="gap-2">
            <User className="h-4 w-4" />
            {userEmail}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={handleSignOut}>
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}
```

**Step 4: Create dashboard layout**

Create `app/(dashboard)/layout.tsx`:
```typescript
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Sidebar } from '@/components/layout/sidebar'
import { Header } from '@/components/layout/header'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header userEmail={user.email || ''} />
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
```

**Step 5: Create dashboard page**

Create `app/(dashboard)/dashboard/page.tsx`:
```typescript
export default function DashboardPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
      <p className="text-muted-foreground">
        Welcome to your personal tracker. Start by adding goals or tracking your finances.
      </p>
    </div>
  )
}
```

**Step 6: Update home page to redirect**

Modify `app/page.tsx`:
```typescript
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function Home() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/dashboard')
  } else {
    redirect('/login')
  }
}
```

**Step 7: Commit**

```bash
git add .
git commit -m "feat: add protected dashboard layout with sidebar navigation"
```

---

## Phase 2: Database Schema & Core Models

### Task 6: Create Database Schema

**Files:**
- Create: `supabase/migrations/001_initial_schema.sql`

**Step 1: Create migrations directory**

Run:
```bash
mkdir -p supabase/migrations
```

**Step 2: Create initial schema migration**

Create `supabase/migrations/001_initial_schema.sql`:
```sql
-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Goals table
create table goals (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  description text,
  goal_type text not null check (goal_type in ('habit', 'target', 'milestone')),
  status text not null default 'active' check (status in ('active', 'completed', 'paused', 'archived')),

  -- For habit type
  frequency text check (frequency in ('daily', 'weekly', 'monthly')),

  -- For target type
  target_value numeric,
  current_value numeric default 0,
  unit text,

  -- For milestone type
  due_date date,

  -- Metadata
  color text default '#3b82f6',
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Goal entries (for tracking habit completions and target progress)
create table goal_entries (
  id uuid primary key default uuid_generate_v4(),
  goal_id uuid references goals(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  entry_date date not null,
  completed boolean default false,
  value numeric,
  notes text,
  created_at timestamp with time zone default now()
);

-- Milestones (sub-tasks for milestone-type goals)
create table milestones (
  id uuid primary key default uuid_generate_v4(),
  goal_id uuid references goals(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  completed boolean default false,
  due_date date,
  sort_order integer default 0,
  created_at timestamp with time zone default now()
);

-- Investments
create table investments (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  investment_type text not null,
  principal numeric not null,
  current_value numeric not null,
  interest_rate numeric, -- Annual interest rate as decimal (0.07 = 7%)
  start_date date not null,
  notes text,
  color text default '#10b981',
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Investment value history (for tracking over time)
create table investment_history (
  id uuid primary key default uuid_generate_v4(),
  investment_id uuid references investments(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  recorded_date date not null,
  value numeric not null,
  created_at timestamp with time zone default now()
);

-- Row Level Security
alter table goals enable row level security;
alter table goal_entries enable row level security;
alter table milestones enable row level security;
alter table investments enable row level security;
alter table investment_history enable row level security;

-- Policies for goals
create policy "Users can view own goals"
  on goals for select
  using (auth.uid() = user_id);

create policy "Users can insert own goals"
  on goals for insert
  with check (auth.uid() = user_id);

create policy "Users can update own goals"
  on goals for update
  using (auth.uid() = user_id);

create policy "Users can delete own goals"
  on goals for delete
  using (auth.uid() = user_id);

-- Policies for goal_entries
create policy "Users can view own goal entries"
  on goal_entries for select
  using (auth.uid() = user_id);

create policy "Users can insert own goal entries"
  on goal_entries for insert
  with check (auth.uid() = user_id);

create policy "Users can update own goal entries"
  on goal_entries for update
  using (auth.uid() = user_id);

create policy "Users can delete own goal entries"
  on goal_entries for delete
  using (auth.uid() = user_id);

-- Policies for milestones
create policy "Users can view own milestones"
  on milestones for select
  using (auth.uid() = user_id);

create policy "Users can insert own milestones"
  on milestones for insert
  with check (auth.uid() = user_id);

create policy "Users can update own milestones"
  on milestones for update
  using (auth.uid() = user_id);

create policy "Users can delete own milestones"
  on milestones for delete
  using (auth.uid() = user_id);

-- Policies for investments
create policy "Users can view own investments"
  on investments for select
  using (auth.uid() = user_id);

create policy "Users can insert own investments"
  on investments for insert
  with check (auth.uid() = user_id);

create policy "Users can update own investments"
  on investments for update
  using (auth.uid() = user_id);

create policy "Users can delete own investments"
  on investments for delete
  using (auth.uid() = user_id);

-- Policies for investment_history
create policy "Users can view own investment history"
  on investment_history for select
  using (auth.uid() = user_id);

create policy "Users can insert own investment history"
  on investment_history for insert
  with check (auth.uid() = user_id);

-- Indexes for performance
create index goals_user_id_idx on goals(user_id);
create index goal_entries_goal_id_idx on goal_entries(goal_id);
create index goal_entries_entry_date_idx on goal_entries(entry_date);
create index milestones_goal_id_idx on milestones(goal_id);
create index investments_user_id_idx on investments(user_id);
create index investment_history_investment_id_idx on investment_history(investment_id);

-- Updated at trigger function
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Apply updated_at triggers
create trigger update_goals_updated_at
  before update on goals
  for each row execute function update_updated_at_column();

create trigger update_investments_updated_at
  before update on investments
  for each row execute function update_updated_at_column();
```

**Step 3: Apply migration**

Note: User needs to run this SQL in Supabase Dashboard > SQL Editor, or use Supabase CLI:
```bash
npx supabase db push
```

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add database schema for goals and investments"
```

---

### Task 7: Create TypeScript Types

**Files:**
- Create: `types/database.ts`
- Create: `types/index.ts`

**Step 1: Create database types**

Create `types/database.ts`:
```typescript
export type GoalType = 'habit' | 'target' | 'milestone'
export type GoalStatus = 'active' | 'completed' | 'paused' | 'archived'
export type Frequency = 'daily' | 'weekly' | 'monthly'

export interface Goal {
  id: string
  user_id: string
  title: string
  description: string | null
  goal_type: GoalType
  status: GoalStatus
  frequency: Frequency | null
  target_value: number | null
  current_value: number | null
  unit: string | null
  due_date: string | null
  color: string
  created_at: string
  updated_at: string
}

export interface GoalEntry {
  id: string
  goal_id: string
  user_id: string
  entry_date: string
  completed: boolean
  value: number | null
  notes: string | null
  created_at: string
}

export interface Milestone {
  id: string
  goal_id: string
  user_id: string
  title: string
  completed: boolean
  due_date: string | null
  sort_order: number
  created_at: string
}

export interface Investment {
  id: string
  user_id: string
  name: string
  investment_type: string
  principal: number
  current_value: number
  interest_rate: number | null
  start_date: string
  notes: string | null
  color: string
  created_at: string
  updated_at: string
}

export interface InvestmentHistory {
  id: string
  investment_id: string
  user_id: string
  recorded_date: string
  value: number
  created_at: string
}

// Insert types (for creating new records)
export type GoalInsert = Omit<Goal, 'id' | 'created_at' | 'updated_at'>
export type GoalEntryInsert = Omit<GoalEntry, 'id' | 'created_at'>
export type MilestoneInsert = Omit<Milestone, 'id' | 'created_at'>
export type InvestmentInsert = Omit<Investment, 'id' | 'created_at' | 'updated_at'>
export type InvestmentHistoryInsert = Omit<InvestmentHistory, 'id' | 'created_at'>

// Update types (for updating records)
export type GoalUpdate = Partial<Omit<Goal, 'id' | 'user_id' | 'created_at'>>
export type InvestmentUpdate = Partial<Omit<Investment, 'id' | 'user_id' | 'created_at'>>
```

**Step 2: Create index file**

Create `types/index.ts`:
```typescript
export * from './database'
```

**Step 3: Commit**

```bash
git add .
git commit -m "feat: add typescript types for database models"
```

---

## Phase 3: Goal Tracking Feature

### Task 8: Create Goals List Page

**Files:**
- Create: `app/(dashboard)/goals/page.tsx`
- Create: `components/goals/goal-card.tsx`
- Create: `components/goals/create-goal-dialog.tsx`
- Create: `lib/actions/goals.ts`

**Step 1: Write test for goal card**

Create `__tests__/components/goals/goal-card.test.tsx`:
```typescript
import { render, screen } from '@testing-library/react'
import { GoalCard } from '@/components/goals/goal-card'
import { Goal } from '@/types'

const mockHabitGoal: Goal = {
  id: '1',
  user_id: 'user-1',
  title: 'Exercise Daily',
  description: 'Stay healthy',
  goal_type: 'habit',
  status: 'active',
  frequency: 'daily',
  target_value: null,
  current_value: null,
  unit: null,
  due_date: null,
  color: '#3b82f6',
  created_at: '2024-01-01',
  updated_at: '2024-01-01',
}

describe('GoalCard', () => {
  it('renders goal title and type', () => {
    render(<GoalCard goal={mockHabitGoal} />)
    expect(screen.getByText('Exercise Daily')).toBeInTheDocument()
    expect(screen.getByText(/habit/i)).toBeInTheDocument()
  })
})
```

**Step 2: Run test to verify it fails**

Run: `npm test -- goal-card`
Expected: FAIL - GoalCard not found

**Step 3: Create goal card component**

Create `components/goals/goal-card.tsx`:
```typescript
'use client'

import { Goal } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Target, Calendar, TrendingUp } from 'lucide-react'

interface GoalCardProps {
  goal: Goal
  onClick?: () => void
}

const goalTypeIcons = {
  habit: Calendar,
  target: TrendingUp,
  milestone: Target,
}

export function GoalCard({ goal, onClick }: GoalCardProps) {
  const Icon = goalTypeIcons[goal.goal_type]

  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={onClick}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div
              className="p-2 rounded-lg"
              style={{ backgroundColor: `${goal.color}20` }}
            >
              <Icon className="h-4 w-4" style={{ color: goal.color }} />
            </div>
            <CardTitle className="text-lg">{goal.title}</CardTitle>
          </div>
          <Badge variant={goal.status === 'active' ? 'default' : 'secondary'}>
            {goal.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Badge variant="outline">{goal.goal_type}</Badge>
          {goal.frequency && (
            <span className="capitalize">{goal.frequency}</span>
          )}
          {goal.target_value && (
            <span>
              {goal.current_value || 0} / {goal.target_value} {goal.unit}
            </span>
          )}
          {goal.due_date && (
            <span>Due: {new Date(goal.due_date).toLocaleDateString()}</span>
          )}
        </div>
        {goal.description && (
          <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
            {goal.description}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
```

**Step 4: Add badge component**

Run:
```bash
npx shadcn@latest add badge
```

**Step 5: Run test to verify it passes**

Run: `npm test -- goal-card`
Expected: PASS

**Step 6: Create server action for goals**

Create `lib/actions/goals.ts`:
```typescript
'use server'

import { createClient } from '@/lib/supabase/server'
import { Goal, GoalInsert, GoalUpdate } from '@/types'
import { revalidatePath } from 'next/cache'

export async function getGoals(): Promise<Goal[]> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  const { data, error } = await supabase
    .from('goals')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return data || []
}

export async function createGoal(goal: Omit<GoalInsert, 'user_id'>): Promise<Goal> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  const { data, error } = await supabase
    .from('goals')
    .insert({ ...goal, user_id: user.id })
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/goals')
  return data
}

export async function updateGoal(id: string, updates: GoalUpdate): Promise<Goal> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  const { data, error } = await supabase
    .from('goals')
    .update(updates)
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/goals')
  return data
}

export async function deleteGoal(id: string): Promise<void> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  const { error } = await supabase
    .from('goals')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/goals')
}
```

**Step 7: Create goals page**

Create `app/(dashboard)/goals/page.tsx`:
```typescript
import { getGoals } from '@/lib/actions/goals'
import { GoalCard } from '@/components/goals/goal-card'
import { CreateGoalDialog } from '@/components/goals/create-goal-dialog'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'

export default async function GoalsPage() {
  const goals = await getGoals()

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Goals</h1>
        <CreateGoalDialog>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Goal
          </Button>
        </CreateGoalDialog>
      </div>

      {goals.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">
            You haven't created any goals yet.
          </p>
          <CreateGoalDialog>
            <Button>Create your first goal</Button>
          </CreateGoalDialog>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {goals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} />
          ))}
        </div>
      )}
    </div>
  )
}
```

**Step 8: Create goal dialog component**

Create `components/goals/create-goal-dialog.tsx`:
```typescript
'use client'

import { useState } from 'react'
import { createGoal } from '@/lib/actions/goals'
import { GoalType, Frequency } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface CreateGoalDialogProps {
  children: React.ReactNode
}

export function CreateGoalDialog({ children }: CreateGoalDialogProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [goalType, setGoalType] = useState<GoalType>('habit')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)

    try {
      await createGoal({
        title: formData.get('title') as string,
        description: formData.get('description') as string || null,
        goal_type: goalType,
        status: 'active',
        frequency: goalType === 'habit' ? formData.get('frequency') as Frequency : null,
        target_value: goalType === 'target' ? Number(formData.get('target_value')) : null,
        current_value: goalType === 'target' ? 0 : null,
        unit: goalType === 'target' ? formData.get('unit') as string : null,
        due_date: goalType === 'milestone' ? formData.get('due_date') as string : null,
        color: formData.get('color') as string || '#3b82f6',
      })
      setOpen(false)
    } catch (error) {
      console.error('Failed to create goal:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Goal</DialogTitle>
          <DialogDescription>
            Set up a new goal to track your progress.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" name="title" required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="goal_type">Type</Label>
            <Select value={goalType} onValueChange={(v) => setGoalType(v as GoalType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="habit">Habit (daily/weekly tracking)</SelectItem>
                <SelectItem value="target">Target (numeric goal)</SelectItem>
                <SelectItem value="milestone">Milestone (with sub-tasks)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {goalType === 'habit' && (
            <div className="space-y-2">
              <Label htmlFor="frequency">Frequency</Label>
              <Select name="frequency" defaultValue="daily">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {goalType === 'target' && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="target_value">Target Value</Label>
                <Input
                  id="target_value"
                  name="target_value"
                  type="number"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="unit">Unit</Label>
                <Input id="unit" name="unit" placeholder="e.g., books, miles" />
              </div>
            </div>
          )}

          {goalType === 'milestone' && (
            <div className="space-y-2">
              <Label htmlFor="due_date">Due Date</Label>
              <Input id="due_date" name="due_date" type="date" />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="color">Color</Label>
            <Input id="color" name="color" type="color" defaultValue="#3b82f6" />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create Goal'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
```

**Step 9: Add required shadcn components**

Run:
```bash
npx shadcn@latest add textarea select
```

**Step 10: Commit**

```bash
git add .
git commit -m "feat: add goals list page with create goal dialog"
```

---

### Task 9: Create Goal Detail Page with Tracking

**Files:**
- Create: `app/(dashboard)/goals/[id]/page.tsx`
- Create: `components/goals/habit-tracker.tsx`
- Create: `components/goals/target-progress.tsx`
- Create: `components/goals/milestone-list.tsx`
- Create: `lib/actions/goal-entries.ts`

**Step 1: Create goal entries actions**

Create `lib/actions/goal-entries.ts`:
```typescript
'use server'

import { createClient } from '@/lib/supabase/server'
import { GoalEntry, GoalEntryInsert } from '@/types'
import { revalidatePath } from 'next/cache'

export async function getGoalEntries(goalId: string, startDate: string, endDate: string): Promise<GoalEntry[]> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  const { data, error } = await supabase
    .from('goal_entries')
    .select('*')
    .eq('goal_id', goalId)
    .eq('user_id', user.id)
    .gte('entry_date', startDate)
    .lte('entry_date', endDate)
    .order('entry_date', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return data || []
}

export async function toggleGoalEntry(goalId: string, date: string): Promise<GoalEntry> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  // Check if entry exists
  const { data: existing } = await supabase
    .from('goal_entries')
    .select('*')
    .eq('goal_id', goalId)
    .eq('user_id', user.id)
    .eq('entry_date', date)
    .single()

  if (existing) {
    // Toggle completion
    const { data, error } = await supabase
      .from('goal_entries')
      .update({ completed: !existing.completed })
      .eq('id', existing.id)
      .select()
      .single()

    if (error) throw new Error(error.message)
    revalidatePath(`/goals/${goalId}`)
    return data
  } else {
    // Create new entry
    const { data, error } = await supabase
      .from('goal_entries')
      .insert({
        goal_id: goalId,
        user_id: user.id,
        entry_date: date,
        completed: true,
      })
      .select()
      .single()

    if (error) throw new Error(error.message)
    revalidatePath(`/goals/${goalId}`)
    return data
  }
}

export async function updateGoalProgress(goalId: string, value: number): Promise<void> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  const today = new Date().toISOString().split('T')[0]

  // Upsert entry with new value
  const { error } = await supabase
    .from('goal_entries')
    .upsert({
      goal_id: goalId,
      user_id: user.id,
      entry_date: today,
      value,
      completed: true,
    }, {
      onConflict: 'goal_id,user_id,entry_date',
    })

  if (error) throw new Error(error.message)

  // Update goal's current_value
  const { error: updateError } = await supabase
    .from('goals')
    .update({ current_value: value })
    .eq('id', goalId)
    .eq('user_id', user.id)

  if (updateError) throw new Error(updateError.message)

  revalidatePath(`/goals/${goalId}`)
}
```

**Step 2: Create habit tracker component**

Create `components/goals/habit-tracker.tsx`:
```typescript
'use client'

import { useState, useEffect } from 'react'
import { Goal, GoalEntry } from '@/types'
import { toggleGoalEntry, getGoalEntries } from '@/lib/actions/goal-entries'
import { cn } from '@/lib/utils'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday } from 'date-fns'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, Check } from 'lucide-react'

interface HabitTrackerProps {
  goal: Goal
}

export function HabitTracker({ goal }: HabitTrackerProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [entries, setEntries] = useState<GoalEntry[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const start = format(startOfMonth(currentMonth), 'yyyy-MM-dd')
    const end = format(endOfMonth(currentMonth), 'yyyy-MM-dd')

    getGoalEntries(goal.id, start, end).then(setEntries)
  }, [goal.id, currentMonth])

  const days = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth),
  })

  const handleToggle = async (date: Date) => {
    setLoading(true)
    try {
      const dateStr = format(date, 'yyyy-MM-dd')
      const updatedEntry = await toggleGoalEntry(goal.id, dateStr)

      setEntries((prev) => {
        const existing = prev.find((e) => e.entry_date === dateStr)
        if (existing) {
          return prev.map((e) => (e.id === existing.id ? updatedEntry : e))
        }
        return [...prev, updatedEntry]
      })
    } finally {
      setLoading(false)
    }
  }

  const isCompleted = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd')
    return entries.some((e) => e.entry_date === dateStr && e.completed)
  }

  // Calculate streak
  const calculateStreak = () => {
    let streak = 0
    const today = new Date()
    const sortedEntries = [...entries]
      .filter((e) => e.completed)
      .sort((a, b) => new Date(b.entry_date).getTime() - new Date(a.entry_date).getTime())

    for (const entry of sortedEntries) {
      const entryDate = new Date(entry.entry_date)
      const expectedDate = new Date(today)
      expectedDate.setDate(expectedDate.getDate() - streak)

      if (isSameDay(entryDate, expectedDate)) {
        streak++
      } else {
        break
      }
    }
    return streak
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1))}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h3 className="text-lg font-semibold w-40 text-center">
            {format(currentMonth, 'MMMM yyyy')}
          </h3>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1))}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="text-sm">
          <span className="font-semibold" style={{ color: goal.color }}>
            {calculateStreak()}
          </span>{' '}
          day streak
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="text-center text-xs text-muted-foreground py-2">
            {day}
          </div>
        ))}

        {/* Empty cells for days before month starts */}
        {Array.from({ length: startOfMonth(currentMonth).getDay() }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {days.map((day) => (
          <button
            key={day.toISOString()}
            onClick={() => handleToggle(day)}
            disabled={loading}
            className={cn(
              'aspect-square rounded-lg flex items-center justify-center text-sm transition-colors',
              isCompleted(day)
                ? 'text-white'
                : isToday(day)
                ? 'border-2 border-primary'
                : 'hover:bg-muted'
            )}
            style={isCompleted(day) ? { backgroundColor: goal.color } : undefined}
          >
            {isCompleted(day) ? (
              <Check className="h-4 w-4" />
            ) : (
              format(day, 'd')
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
```

**Step 3: Install date-fns**

Run:
```bash
npm install date-fns
```

**Step 4: Create target progress component**

Create `components/goals/target-progress.tsx`:
```typescript
'use client'

import { useState } from 'react'
import { Goal } from '@/types'
import { updateGoalProgress } from '@/lib/actions/goal-entries'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'

interface TargetProgressProps {
  goal: Goal
}

export function TargetProgress({ goal }: TargetProgressProps) {
  const [value, setValue] = useState(goal.current_value || 0)
  const [loading, setLoading] = useState(false)

  const progress = goal.target_value
    ? Math.min((value / goal.target_value) * 100, 100)
    : 0

  const handleUpdate = async () => {
    setLoading(true)
    try {
      await updateGoalProgress(goal.id, value)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-2xl font-bold" style={{ color: goal.color }}>
          {value} / {goal.target_value} {goal.unit}
        </span>
        <span className="text-muted-foreground">{Math.round(progress)}%</span>
      </div>

      <Progress value={progress} className="h-3" />

      <div className="flex items-center gap-2">
        <Input
          type="number"
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
          className="w-32"
        />
        <Button onClick={handleUpdate} disabled={loading}>
          {loading ? 'Saving...' : 'Update Progress'}
        </Button>
      </div>
    </div>
  )
}
```

**Step 5: Add progress component**

Run:
```bash
npx shadcn@latest add progress
```

**Step 6: Create milestone list component**

Create `components/goals/milestone-list.tsx`:
```typescript
'use client'

import { useState, useEffect } from 'react'
import { Goal, Milestone } from '@/types'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Plus, Trash2 } from 'lucide-react'

interface MilestoneListProps {
  goal: Goal
}

export function MilestoneList({ goal }: MilestoneListProps) {
  const [milestones, setMilestones] = useState<Milestone[]>([])
  const [newTitle, setNewTitle] = useState('')
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    const fetchMilestones = async () => {
      const { data } = await supabase
        .from('milestones')
        .select('*')
        .eq('goal_id', goal.id)
        .order('sort_order')

      setMilestones(data || [])
    }
    fetchMilestones()
  }, [goal.id, supabase])

  const addMilestone = async () => {
    if (!newTitle.trim()) return
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from('milestones')
      .insert({
        goal_id: goal.id,
        user_id: user.id,
        title: newTitle,
        sort_order: milestones.length,
      })
      .select()
      .single()

    if (!error && data) {
      setMilestones([...milestones, data])
      setNewTitle('')
    }
    setLoading(false)
  }

  const toggleMilestone = async (milestone: Milestone) => {
    const { data, error } = await supabase
      .from('milestones')
      .update({ completed: !milestone.completed })
      .eq('id', milestone.id)
      .select()
      .single()

    if (!error && data) {
      setMilestones(milestones.map((m) => (m.id === milestone.id ? data : m)))
    }
  }

  const deleteMilestone = async (id: string) => {
    const { error } = await supabase
      .from('milestones')
      .delete()
      .eq('id', id)

    if (!error) {
      setMilestones(milestones.filter((m) => m.id !== id))
    }
  }

  const completedCount = milestones.filter((m) => m.completed).length
  const progress = milestones.length > 0
    ? (completedCount / milestones.length) * 100
    : 0

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">
          {completedCount} of {milestones.length} completed ({Math.round(progress)}%)
        </span>
      </div>

      <div className="space-y-2">
        {milestones.map((milestone) => (
          <div
            key={milestone.id}
            className="flex items-center gap-3 p-3 rounded-lg border"
          >
            <Checkbox
              checked={milestone.completed}
              onCheckedChange={() => toggleMilestone(milestone)}
            />
            <span className={milestone.completed ? 'line-through text-muted-foreground' : ''}>
              {milestone.title}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="ml-auto h-8 w-8"
              onClick={() => deleteMilestone(milestone.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <Input
          placeholder="Add a milestone..."
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addMilestone()}
        />
        <Button onClick={addMilestone} disabled={loading || !newTitle.trim()}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
```

**Step 7: Add checkbox component**

Run:
```bash
npx shadcn@latest add checkbox
```

**Step 8: Create goal detail page**

Create `app/(dashboard)/goals/[id]/page.tsx`:
```typescript
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { HabitTracker } from '@/components/goals/habit-tracker'
import { TargetProgress } from '@/components/goals/target-progress'
import { MilestoneList } from '@/components/goals/milestone-list'

interface GoalDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function GoalDetailPage({ params }: GoalDetailPageProps) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    notFound()
  }

  const { data: goal, error } = await supabase
    .from('goals')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (error || !goal) {
    notFound()
  }

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-3xl font-bold">{goal.title}</h1>
          <Badge>{goal.goal_type}</Badge>
          <Badge variant={goal.status === 'active' ? 'default' : 'secondary'}>
            {goal.status}
          </Badge>
        </div>
        {goal.description && (
          <p className="text-muted-foreground">{goal.description}</p>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {goal.goal_type === 'habit' && 'Track Your Habit'}
            {goal.goal_type === 'target' && 'Progress'}
            {goal.goal_type === 'milestone' && 'Milestones'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {goal.goal_type === 'habit' && <HabitTracker goal={goal} />}
          {goal.goal_type === 'target' && <TargetProgress goal={goal} />}
          {goal.goal_type === 'milestone' && <MilestoneList goal={goal} />}
        </CardContent>
      </Card>
    </div>
  )
}
```

**Step 9: Update goal card to link to detail page**

Modify `components/goals/goal-card.tsx`:
```typescript
'use client'

import Link from 'next/link'
import { Goal } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Target, Calendar, TrendingUp } from 'lucide-react'

interface GoalCardProps {
  goal: Goal
}

const goalTypeIcons = {
  habit: Calendar,
  target: TrendingUp,
  milestone: Target,
}

export function GoalCard({ goal }: GoalCardProps) {
  const Icon = goalTypeIcons[goal.goal_type]

  return (
    <Link href={`/goals/${goal.id}`}>
      <Card className="cursor-pointer hover:shadow-md transition-shadow h-full">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <div
                className="p-2 rounded-lg"
                style={{ backgroundColor: `${goal.color}20` }}
              >
                <Icon className="h-4 w-4" style={{ color: goal.color }} />
              </div>
              <CardTitle className="text-lg">{goal.title}</CardTitle>
            </div>
            <Badge variant={goal.status === 'active' ? 'default' : 'secondary'}>
              {goal.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Badge variant="outline">{goal.goal_type}</Badge>
            {goal.frequency && (
              <span className="capitalize">{goal.frequency}</span>
            )}
            {goal.target_value && (
              <span>
                {goal.current_value || 0} / {goal.target_value} {goal.unit}
              </span>
            )}
            {goal.due_date && (
              <span>Due: {new Date(goal.due_date).toLocaleDateString()}</span>
            )}
          </div>
          {goal.description && (
            <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
              {goal.description}
            </p>
          )}
        </CardContent>
      </Card>
    </Link>
  )
}
```

**Step 10: Commit**

```bash
git add .
git commit -m "feat: add goal detail page with habit tracking, target progress, and milestones"
```

---

## Phase 4: Calendar View

### Task 10: Create Calendar Page

**Files:**
- Create: `app/(dashboard)/calendar/page.tsx`
- Create: `components/calendar/calendar-view.tsx`
- Create: `components/calendar/day-cell.tsx`

**Step 1: Create calendar view component**

Create `components/calendar/calendar-view.tsx`:
```typescript
'use client'

import { useState } from 'react'
import { Goal, GoalEntry } from '@/types'
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isToday,
  isSameDay
} from 'date-fns'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CalendarViewProps {
  goals: Goal[]
  entries: GoalEntry[]
}

export function CalendarView({ goals, entries }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date())

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const calendarStart = startOfWeek(monthStart)
  const calendarEnd = endOfWeek(monthEnd)

  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd })

  const getEntriesForDay = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd')
    return entries.filter((e) => e.entry_date === dateStr && e.completed)
  }

  const getGoalById = (id: string) => goals.find((g) => g.id === id)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <h2 className="text-xl font-semibold">
          {format(currentDate, 'MMMM yyyy')}
        </h2>
        <Button
          variant="outline"
          size="icon"
          onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-px bg-border rounded-lg overflow-hidden">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div
            key={day}
            className="bg-muted text-center text-sm font-medium py-2"
          >
            {day}
          </div>
        ))}

        {days.map((day) => {
          const dayEntries = getEntriesForDay(day)
          const inCurrentMonth = isSameMonth(day, currentDate)

          return (
            <div
              key={day.toISOString()}
              className={cn(
                'bg-card min-h-24 p-2',
                !inCurrentMonth && 'bg-muted/50',
                isToday(day) && 'ring-2 ring-primary ring-inset'
              )}
            >
              <div className={cn(
                'text-sm mb-1',
                !inCurrentMonth && 'text-muted-foreground'
              )}>
                {format(day, 'd')}
              </div>
              <div className="space-y-1">
                {dayEntries.slice(0, 3).map((entry) => {
                  const goal = getGoalById(entry.goal_id)
                  if (!goal) return null
                  return (
                    <div
                      key={entry.id}
                      className="text-xs px-1 py-0.5 rounded truncate text-white"
                      style={{ backgroundColor: goal.color }}
                    >
                      {goal.title}
                    </div>
                  )
                })}
                {dayEntries.length > 3 && (
                  <div className="text-xs text-muted-foreground">
                    +{dayEntries.length - 3} more
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
```

**Step 2: Create calendar page**

Create `app/(dashboard)/calendar/page.tsx`:
```typescript
import { createClient } from '@/lib/supabase/server'
import { CalendarView } from '@/components/calendar/calendar-view'
import { format, startOfMonth, endOfMonth, subMonths, addMonths } from 'date-fns'

export default async function CalendarPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  // Get goals
  const { data: goals } = await supabase
    .from('goals')
    .select('*')
    .eq('user_id', user.id)
    .eq('goal_type', 'habit')

  // Get entries for a 3-month range (previous, current, next)
  const now = new Date()
  const start = format(startOfMonth(subMonths(now, 1)), 'yyyy-MM-dd')
  const end = format(endOfMonth(addMonths(now, 1)), 'yyyy-MM-dd')

  const { data: entries } = await supabase
    .from('goal_entries')
    .select('*')
    .eq('user_id', user.id)
    .gte('entry_date', start)
    .lte('entry_date', end)

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Calendar</h1>
      <CalendarView goals={goals || []} entries={entries || []} />
    </div>
  )
}
```

**Step 3: Commit**

```bash
git add .
git commit -m "feat: add calendar view showing habit completions"
```

---

## Phase 5: Financial Tracking

### Task 11: Create Investments Page

**Files:**
- Create: `app/(dashboard)/finances/page.tsx`
- Create: `components/finances/investment-card.tsx`
- Create: `components/finances/create-investment-dialog.tsx`
- Create: `lib/actions/investments.ts`

**Step 1: Create investments server actions**

Create `lib/actions/investments.ts`:
```typescript
'use server'

import { createClient } from '@/lib/supabase/server'
import { Investment, InvestmentInsert, InvestmentUpdate } from '@/types'
import { revalidatePath } from 'next/cache'

export async function getInvestments(): Promise<Investment[]> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  const { data, error } = await supabase
    .from('investments')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return data || []
}

export async function createInvestment(investment: Omit<InvestmentInsert, 'user_id'>): Promise<Investment> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  const { data, error } = await supabase
    .from('investments')
    .insert({ ...investment, user_id: user.id })
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/finances')
  return data
}

export async function updateInvestment(id: string, updates: InvestmentUpdate): Promise<Investment> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  const { data, error } = await supabase
    .from('investments')
    .update(updates)
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/finances')
  return data
}

export async function deleteInvestment(id: string): Promise<void> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  const { error } = await supabase
    .from('investments')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/finances')
}
```

**Step 2: Create investment card component**

Create `components/finances/investment-card.tsx`:
```typescript
'use client'

import { Investment } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface InvestmentCardProps {
  investment: Investment
  onClick?: () => void
}

export function InvestmentCard({ investment, onClick }: InvestmentCardProps) {
  const gain = investment.current_value - investment.principal
  const gainPercent = (gain / investment.principal) * 100
  const isPositive = gain >= 0

  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={onClick}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div
              className="p-2 rounded-lg"
              style={{ backgroundColor: `${investment.color}20` }}
            >
              {isPositive ? (
                <TrendingUp className="h-4 w-4" style={{ color: investment.color }} />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
            </div>
            <CardTitle className="text-lg">{investment.name}</CardTitle>
          </div>
          <Badge variant="outline">{investment.investment_type}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Current Value</span>
            <span className="font-semibold">
              ${investment.current_value.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Principal</span>
            <span>${investment.principal.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Gain/Loss</span>
            <span className={isPositive ? 'text-green-600' : 'text-red-600'}>
              {isPositive ? '+' : ''}${gain.toLocaleString()} ({gainPercent.toFixed(1)}%)
            </span>
          </div>
          {investment.interest_rate && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Interest Rate</span>
              <span>{(investment.interest_rate * 100).toFixed(2)}%</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
```

**Step 3: Create investment dialog**

Create `components/finances/create-investment-dialog.tsx`:
```typescript
'use client'

import { useState } from 'react'
import { createInvestment } from '@/lib/actions/investments'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

interface CreateInvestmentDialogProps {
  children: React.ReactNode
}

export function CreateInvestmentDialog({ children }: CreateInvestmentDialogProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)

    try {
      await createInvestment({
        name: formData.get('name') as string,
        investment_type: formData.get('investment_type') as string,
        principal: Number(formData.get('principal')),
        current_value: Number(formData.get('current_value')),
        interest_rate: formData.get('interest_rate')
          ? Number(formData.get('interest_rate')) / 100
          : null,
        start_date: formData.get('start_date') as string,
        notes: formData.get('notes') as string || null,
        color: formData.get('color') as string || '#10b981',
      })
      setOpen(false)
    } catch (error) {
      console.error('Failed to create investment:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Investment</DialogTitle>
          <DialogDescription>
            Track a new investment or savings account.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" placeholder="e.g., Roth IRA" required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="investment_type">Type</Label>
            <Input
              id="investment_type"
              name="investment_type"
              placeholder="e.g., 401k, Savings, Stocks"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="principal">Principal ($)</Label>
              <Input
                id="principal"
                name="principal"
                type="number"
                step="0.01"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="current_value">Current Value ($)</Label>
              <Input
                id="current_value"
                name="current_value"
                type="number"
                step="0.01"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="interest_rate">Interest Rate (%)</Label>
              <Input
                id="interest_rate"
                name="interest_rate"
                type="number"
                step="0.01"
                placeholder="e.g., 7"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="start_date">Start Date</Label>
              <Input
                id="start_date"
                name="start_date"
                type="date"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" name="notes" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="color">Color</Label>
            <Input id="color" name="color" type="color" defaultValue="#10b981" />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Adding...' : 'Add Investment'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
```

**Step 4: Create finances page**

Create `app/(dashboard)/finances/page.tsx`:
```typescript
import { getInvestments } from '@/lib/actions/investments'
import { InvestmentCard } from '@/components/finances/investment-card'
import { CreateInvestmentDialog } from '@/components/finances/create-investment-dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, TrendingUp, Wallet, PiggyBank } from 'lucide-react'

export default async function FinancesPage() {
  const investments = await getInvestments()

  const totalValue = investments.reduce((sum, inv) => sum + inv.current_value, 0)
  const totalPrincipal = investments.reduce((sum, inv) => sum + inv.principal, 0)
  const totalGain = totalValue - totalPrincipal
  const totalGainPercent = totalPrincipal > 0 ? (totalGain / totalPrincipal) * 100 : 0

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Finances</h1>
        <CreateInvestmentDialog>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Investment
          </Button>
        </CreateInvestmentDialog>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalValue.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Invested</CardTitle>
            <PiggyBank className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalPrincipal.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Gain/Loss</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${totalGain >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {totalGain >= 0 ? '+' : ''}${totalGain.toLocaleString()} ({totalGainPercent.toFixed(1)}%)
            </div>
          </CardContent>
        </Card>
      </div>

      {investments.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">
            You haven't added any investments yet.
          </p>
          <CreateInvestmentDialog>
            <Button>Add your first investment</Button>
          </CreateInvestmentDialog>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {investments.map((investment) => (
            <InvestmentCard key={investment.id} investment={investment} />
          ))}
        </div>
      )}
    </div>
  )
}
```

**Step 5: Commit**

```bash
git add .
git commit -m "feat: add investments page with summary cards"
```

---

### Task 12: Create Investment Projections

**Files:**
- Create: `components/finances/projection-chart.tsx`
- Create: `components/finances/projection-calculator.tsx`
- Modify: `app/(dashboard)/finances/page.tsx`

**Step 1: Install recharts**

Run:
```bash
npm install recharts
```

**Step 2: Create projection calculator component**

Create `components/finances/projection-calculator.tsx`:
```typescript
'use client'

import { useState } from 'react'
import { Investment } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { ProjectionChart } from './projection-chart'

interface ProjectionCalculatorProps {
  investments: Investment[]
}

interface ProjectionData {
  year: number
  [key: string]: number
}

export function ProjectionCalculator({ investments }: ProjectionCalculatorProps) {
  const [years, setYears] = useState(10)
  const [selectedInvestments, setSelectedInvestments] = useState<string[]>(
    investments.map((i) => i.id)
  )
  const [customRates, setCustomRates] = useState<Record<string, number>>({})

  const toggleInvestment = (id: string) => {
    setSelectedInvestments((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    )
  }

  const getRate = (investment: Investment) => {
    return customRates[investment.id] ?? (investment.interest_rate || 0.07)
  }

  // Calculate projections
  const calculateProjections = (): ProjectionData[] => {
    const data: ProjectionData[] = []

    for (let year = 0; year <= years; year++) {
      const point: ProjectionData = { year }
      let total = 0

      selectedInvestments.forEach((id) => {
        const investment = investments.find((i) => i.id === id)
        if (!investment) return

        const rate = getRate(investment)
        const value = investment.current_value * Math.pow(1 + rate, year)
        point[investment.name] = Math.round(value)
        total += value
      })

      point.Total = Math.round(total)
      data.push(point)
    }

    return data
  }

  const projectionData = calculateProjections()
  const finalTotal = projectionData[projectionData.length - 1]?.Total || 0
  const initialTotal = projectionData[0]?.Total || 0
  const projectedGain = finalTotal - initialTotal

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle>Investment Projections</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Projection Period (Years)</Label>
              <Input
                type="number"
                value={years}
                onChange={(e) => setYears(Number(e.target.value))}
                min={1}
                max={50}
              />
            </div>

            <div className="space-y-2">
              <Label>Include Investments</Label>
              <div className="space-y-2">
                {investments.map((investment) => (
                  <div key={investment.id} className="flex items-center gap-2">
                    <Checkbox
                      checked={selectedInvestments.includes(investment.id)}
                      onCheckedChange={() => toggleInvestment(investment.id)}
                    />
                    <span className="flex-1">{investment.name}</span>
                    <Input
                      type="number"
                      step="0.1"
                      value={(getRate(investment) * 100).toFixed(1)}
                      onChange={(e) =>
                        setCustomRates((prev) => ({
                          ...prev,
                          [investment.id]: Number(e.target.value) / 100,
                        }))
                      }
                      className="w-20"
                    />
                    <span className="text-sm text-muted-foreground">%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-muted">
              <p className="text-sm text-muted-foreground mb-1">
                Projected Value in {years} years
              </p>
              <p className="text-3xl font-bold">${finalTotal.toLocaleString()}</p>
              <p className="text-sm text-green-600">
                +${projectedGain.toLocaleString()} projected gain
              </p>
            </div>
          </div>
        </div>

        {selectedInvestments.length > 0 && (
          <ProjectionChart
            data={projectionData}
            investments={investments.filter((i) => selectedInvestments.includes(i.id))}
          />
        )}
      </CardContent>
    </Card>
  )
}
```

**Step 3: Create projection chart component**

Create `components/finances/projection-chart.tsx`:
```typescript
'use client'

import { Investment } from '@/types'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

interface ProjectionChartProps {
  data: Array<{ year: number; [key: string]: number }>
  investments: Investment[]
}

export function ProjectionChart({ data, investments }: ProjectionChartProps) {
  const formatCurrency = (value: number) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`
    }
    if (value >= 1000) {
      return `$${(value / 1000).toFixed(0)}K`
    }
    return `$${value}`
  }

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis
            dataKey="year"
            label={{ value: 'Years', position: 'insideBottom', offset: -5 }}
          />
          <YAxis tickFormatter={formatCurrency} />
          <Tooltip
            formatter={(value: number) => [`$${value.toLocaleString()}`, '']}
            labelFormatter={(label) => `Year ${label}`}
          />
          <Legend />

          {investments.map((investment) => (
            <Line
              key={investment.id}
              type="monotone"
              dataKey={investment.name}
              stroke={investment.color}
              strokeWidth={2}
              dot={false}
            />
          ))}

          {investments.length > 1 && (
            <Line
              type="monotone"
              dataKey="Total"
              stroke="#6366f1"
              strokeWidth={3}
              strokeDasharray="5 5"
              dot={false}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
```

**Step 4: Add projections to finances page**

Modify `app/(dashboard)/finances/page.tsx` to add at the end before the closing tag:
```typescript
import { getInvestments } from '@/lib/actions/investments'
import { InvestmentCard } from '@/components/finances/investment-card'
import { CreateInvestmentDialog } from '@/components/finances/create-investment-dialog'
import { ProjectionCalculator } from '@/components/finances/projection-calculator'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, TrendingUp, Wallet, PiggyBank } from 'lucide-react'

export default async function FinancesPage() {
  const investments = await getInvestments()

  const totalValue = investments.reduce((sum, inv) => sum + inv.current_value, 0)
  const totalPrincipal = investments.reduce((sum, inv) => sum + inv.principal, 0)
  const totalGain = totalValue - totalPrincipal
  const totalGainPercent = totalPrincipal > 0 ? (totalGain / totalPrincipal) * 100 : 0

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Finances</h1>
        <CreateInvestmentDialog>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Investment
          </Button>
        </CreateInvestmentDialog>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalValue.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Invested</CardTitle>
            <PiggyBank className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalPrincipal.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Gain/Loss</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${totalGain >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {totalGain >= 0 ? '+' : ''}${totalGain.toLocaleString()} ({totalGainPercent.toFixed(1)}%)
            </div>
          </CardContent>
        </Card>
      </div>

      {investments.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">
            You haven't added any investments yet.
          </p>
          <CreateInvestmentDialog>
            <Button>Add your first investment</Button>
          </CreateInvestmentDialog>
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {investments.map((investment) => (
              <InvestmentCard key={investment.id} investment={investment} />
            ))}
          </div>

          <ProjectionCalculator investments={investments} />
        </>
      )}
    </div>
  )
}
```

**Step 5: Commit**

```bash
git add .
git commit -m "feat: add investment projection calculator with charts"
```

---

## Phase 6: Dashboard & Analytics

### Task 13: Build Dashboard with Widgets

**Files:**
- Modify: `app/(dashboard)/dashboard/page.tsx`
- Create: `components/dashboard/goals-summary.tsx`
- Create: `components/dashboard/recent-activity.tsx`
- Create: `components/dashboard/streak-widget.tsx`
- Create: `components/dashboard/portfolio-widget.tsx`

**Step 1: Create goals summary widget**

Create `components/dashboard/goals-summary.tsx`:
```typescript
import { Goal } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import Link from 'next/link'

interface GoalsSummaryProps {
  goals: Goal[]
}

export function GoalsSummary({ goals }: GoalsSummaryProps) {
  const activeGoals = goals.filter((g) => g.status === 'active')
  const completedGoals = goals.filter((g) => g.status === 'completed')

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Goals Overview</CardTitle>
        <Link href="/goals" className="text-sm text-primary hover:underline">
          View all
        </Link>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex justify-between text-sm">
            <span>{activeGoals.length} active</span>
            <span>{completedGoals.length} completed</span>
          </div>

          {activeGoals.slice(0, 3).map((goal) => (
            <div key={goal.id} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="truncate">{goal.title}</span>
                {goal.goal_type === 'target' && goal.target_value && (
                  <span className="text-muted-foreground">
                    {Math.round(((goal.current_value || 0) / goal.target_value) * 100)}%
                  </span>
                )}
              </div>
              {goal.goal_type === 'target' && goal.target_value && (
                <Progress
                  value={((goal.current_value || 0) / goal.target_value) * 100}
                  className="h-2"
                />
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
```

**Step 2: Create streak widget**

Create `components/dashboard/streak-widget.tsx`:
```typescript
import { Goal, GoalEntry } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Flame } from 'lucide-react'

interface StreakWidgetProps {
  goals: Goal[]
  entries: GoalEntry[]
}

export function StreakWidget({ goals, entries }: StreakWidgetProps) {
  const habitGoals = goals.filter((g) => g.goal_type === 'habit' && g.status === 'active')

  const calculateStreak = (goalId: string) => {
    const goalEntries = entries
      .filter((e) => e.goal_id === goalId && e.completed)
      .sort((a, b) => new Date(b.entry_date).getTime() - new Date(a.entry_date).getTime())

    let streak = 0
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    for (const entry of goalEntries) {
      const entryDate = new Date(entry.entry_date)
      entryDate.setHours(0, 0, 0, 0)

      const expectedDate = new Date(today)
      expectedDate.setDate(expectedDate.getDate() - streak)
      expectedDate.setHours(0, 0, 0, 0)

      if (entryDate.getTime() === expectedDate.getTime()) {
        streak++
      } else {
        break
      }
    }
    return streak
  }

  const streaks = habitGoals.map((goal) => ({
    goal,
    streak: calculateStreak(goal.id),
  })).sort((a, b) => b.streak - a.streak)

  const longestStreak = streaks[0]?.streak || 0

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Flame className="h-5 w-5 text-orange-500" />
          Streaks
        </CardTitle>
      </CardHeader>
      <CardContent>
        {streaks.length === 0 ? (
          <p className="text-sm text-muted-foreground">No active habits</p>
        ) : (
          <div className="space-y-3">
            {streaks.slice(0, 4).map(({ goal, streak }) => (
              <div key={goal.id} className="flex items-center justify-between">
                <span className="text-sm truncate">{goal.title}</span>
                <span
                  className="font-semibold"
                  style={{ color: streak > 0 ? goal.color : undefined }}
                >
                  {streak} {streak === 1 ? 'day' : 'days'}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
```

**Step 3: Create portfolio widget**

Create `components/dashboard/portfolio-widget.tsx`:
```typescript
import { Investment } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface PortfolioWidgetProps {
  investments: Investment[]
}

export function PortfolioWidget({ investments }: PortfolioWidgetProps) {
  const totalValue = investments.reduce((sum, inv) => sum + inv.current_value, 0)
  const totalPrincipal = investments.reduce((sum, inv) => sum + inv.principal, 0)
  const totalGain = totalValue - totalPrincipal
  const isPositive = totalGain >= 0

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Portfolio</CardTitle>
        <Link href="/finances" className="text-sm text-primary hover:underline">
          View all
        </Link>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <p className="text-3xl font-bold">${totalValue.toLocaleString()}</p>
            <div className={`flex items-center gap-1 text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
              {isPositive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
              {isPositive ? '+' : ''}${totalGain.toLocaleString()}
            </div>
          </div>

          <div className="space-y-2">
            {investments.slice(0, 3).map((investment) => {
              const gain = investment.current_value - investment.principal
              return (
                <div key={investment.id} className="flex justify-between text-sm">
                  <span className="truncate">{investment.name}</span>
                  <span className={gain >= 0 ? 'text-green-600' : 'text-red-600'}>
                    ${investment.current_value.toLocaleString()}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
```

**Step 4: Create recent activity widget**

Create `components/dashboard/recent-activity.tsx`:
```typescript
import { Goal, GoalEntry } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { format } from 'date-fns'
import { Check, Target } from 'lucide-react'

interface RecentActivityProps {
  goals: Goal[]
  entries: GoalEntry[]
}

export function RecentActivity({ goals, entries }: RecentActivityProps) {
  const recentEntries = entries
    .filter((e) => e.completed)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5)

  const getGoal = (goalId: string) => goals.find((g) => g.id === goalId)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        {recentEntries.length === 0 ? (
          <p className="text-sm text-muted-foreground">No recent activity</p>
        ) : (
          <div className="space-y-3">
            {recentEntries.map((entry) => {
              const goal = getGoal(entry.goal_id)
              if (!goal) return null

              return (
                <div key={entry.id} className="flex items-center gap-3">
                  <div
                    className="p-1.5 rounded-full"
                    style={{ backgroundColor: `${goal.color}20` }}
                  >
                    <Check className="h-3 w-3" style={{ color: goal.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">{goal.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(entry.entry_date), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
```

**Step 5: Update dashboard page**

Modify `app/(dashboard)/dashboard/page.tsx`:
```typescript
import { createClient } from '@/lib/supabase/server'
import { GoalsSummary } from '@/components/dashboard/goals-summary'
import { StreakWidget } from '@/components/dashboard/streak-widget'
import { PortfolioWidget } from '@/components/dashboard/portfolio-widget'
import { RecentActivity } from '@/components/dashboard/recent-activity'
import { format, subDays } from 'date-fns'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  // Fetch all data in parallel
  const [goalsResult, investmentsResult, entriesResult] = await Promise.all([
    supabase.from('goals').select('*').eq('user_id', user.id),
    supabase.from('investments').select('*').eq('user_id', user.id),
    supabase.from('goal_entries')
      .select('*')
      .eq('user_id', user.id)
      .gte('entry_date', format(subDays(new Date(), 30), 'yyyy-MM-dd')),
  ])

  const goals = goalsResult.data || []
  const investments = investmentsResult.data || []
  const entries = entriesResult.data || []

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <GoalsSummary goals={goals} />
        <StreakWidget goals={goals} entries={entries} />
        <PortfolioWidget investments={investments} />
        <div className="md:col-span-2 lg:col-span-3">
          <RecentActivity goals={goals} entries={entries} />
        </div>
      </div>
    </div>
  )
}
```

**Step 6: Commit**

```bash
git add .
git commit -m "feat: add dashboard with goals, streaks, portfolio, and activity widgets"
```

---

## Phase 7: Polish & Settings

### Task 14: Add Settings Page

**Files:**
- Create: `app/(dashboard)/settings/page.tsx`
- Create: `components/settings/profile-form.tsx`
- Create: `components/settings/theme-toggle.tsx`

**Step 1: Create theme toggle**

Create `components/settings/theme-toggle.tsx`:
```typescript
'use client'

import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { Moon, Sun } from 'lucide-react'

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  return (
    <div className="flex items-center gap-2">
      <Button
        variant={theme === 'light' ? 'default' : 'outline'}
        size="sm"
        onClick={() => setTheme('light')}
      >
        <Sun className="h-4 w-4 mr-2" />
        Light
      </Button>
      <Button
        variant={theme === 'dark' ? 'default' : 'outline'}
        size="sm"
        onClick={() => setTheme('dark')}
      >
        <Moon className="h-4 w-4 mr-2" />
        Dark
      </Button>
    </div>
  )
}
```

**Step 2: Install next-themes**

Run:
```bash
npm install next-themes
```

**Step 3: Add theme provider to layout**

Modify `app/layout.tsx`:
```typescript
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { ThemeProvider } from "next-themes"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Goal Tracker",
  description: "Track your goals and finances",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
```

**Step 4: Create settings page**

Create `app/(dashboard)/settings/page.tsx`:
```typescript
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ThemeToggle } from '@/components/settings/theme-toggle'

export default function SettingsPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold mb-6">Settings</h1>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>Customize how the app looks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Theme</p>
                <p className="text-sm text-muted-foreground">
                  Select your preferred color scheme
                </p>
              </div>
              <ThemeToggle />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
```

**Step 5: Commit**

```bash
git add .
git commit -m "feat: add settings page with theme toggle"
```

---

### Task 15: Final Testing & Cleanup

**Step 1: Run all tests**

Run:
```bash
npm test
```
Expected: All tests pass

**Step 2: Run linter**

Run:
```bash
npm run lint
```
Expected: No errors

**Step 3: Build for production**

Run:
```bash
npm run build
```
Expected: Build completes successfully

**Step 4: Update README**

Create `README.md`:
```markdown
# Goal & Financial Tracker

A personal tracking app for goals, habits, and financial projections.

## Features

- **Goal Tracking**: Track habits (daily/weekly), measurable targets, and milestone-based projects
- **Calendar View**: Visualize your habit completions across months
- **Financial Tracking**: Monitor investments and savings
- **Projections**: Calculate future investment values with customizable interest rates
- **Dashboard**: Overview of goals, streaks, portfolio, and recent activity

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Supabase (Auth + PostgreSQL)
- Tailwind CSS + shadcn/ui
- Recharts for visualizations

## Getting Started

1. Clone the repository
2. Install dependencies: `npm install`
3. Create a Supabase project at https://supabase.com
4. Copy `.env.local.example` to `.env.local` and fill in your Supabase credentials
5. Run the database migration in Supabase SQL Editor (see `supabase/migrations/`)
6. Start the dev server: `npm run dev`

## Development

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run test` - Run tests
- `npm run lint` - Run ESLint
```

**Step 5: Final commit**

```bash
git add .
git commit -m "docs: add README and finalize project setup"
```

---

## Summary

This plan creates a full-stack goal and financial tracking application with:

1. **Authentication** - Email/password with Supabase Auth
2. **Goals** - Three types: habits (daily tracking), targets (numeric progress), milestones (sub-tasks)
3. **Calendar** - Monthly view showing habit completions
4. **Finances** - Investment tracking with manual entry
5. **Projections** - Calculate future values with compound interest
6. **Dashboard** - Widgets for goals, streaks, portfolio, and activity
7. **Settings** - Theme toggle (light/dark mode)

Total: 15 tasks across 7 phases
