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
