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
4. Copy `.env.local.example` to `.env.local` and fill in your Supabase credentials:
   - Find these in your Supabase Dashboard → Settings → API
   - `NEXT_PUBLIC_SUPABASE_URL` - Your project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your anon/public key
5. Run the database migration (see below)
6. Start the dev server: `npm run dev`

## Database Setup

### Option 1: Supabase Dashboard (Easiest)

1. Go to your Supabase Dashboard → SQL Editor
2. Click "New query"
3. Copy the contents of `supabase/migrations/001_initial_schema.sql`
4. Paste into the editor and click "Run"

### Option 2: Supabase CLI

```bash
# Install Supabase CLI (if not already installed)
npm install -g supabase

# Login to Supabase
npx supabase login

# Link your project (find project ref in Dashboard → Settings → General)
npx supabase link --project-ref YOUR_PROJECT_REF

# Push the migration
npx supabase db push
```

### Option 3: Direct psql Connection

If you have `psql` installed and prefer direct database access:

```bash
# Find your connection string in Dashboard → Settings → Database → Connection string
psql "YOUR_CONNECTION_STRING" -f supabase/migrations/001_initial_schema.sql
```

## Development

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run test` - Run tests
- `npm run lint` - Run ESLint
