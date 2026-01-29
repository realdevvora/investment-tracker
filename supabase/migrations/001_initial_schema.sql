-- Goal Helper Database Schema
-- Initial migration: Creates tables for goals, investments, and related entities
-- with Row Level Security (RLS) policies for user data isolation

-- ============================================================================
-- EXTENSIONS
-- ============================================================================

-- Enable UUID extension for generating unique identifiers
create extension if not exists "uuid-ossp";

-- ============================================================================
-- TABLES
-- ============================================================================

-- Goals table: Stores user goals with different types (habit, target, milestone)
create table goals (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  description text,
  goal_type text not null check (goal_type in ('habit', 'target', 'milestone')),
  status text not null default 'active' check (status in ('active', 'completed', 'paused', 'archived')),
  frequency text check (frequency in ('daily', 'weekly', 'monthly')),
  target_value numeric,
  current_value numeric default 0,
  unit text,
  due_date date,
  color text default '#3b82f6',
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

comment on table goals is 'Stores user goals with support for habits, targets, and milestones';
comment on column goals.goal_type is 'Type of goal: habit (recurring), target (numeric goal), milestone (checklist)';
comment on column goals.status is 'Current status: active, completed, paused, or archived';
comment on column goals.frequency is 'For habit goals: daily, weekly, or monthly tracking';
comment on column goals.target_value is 'For target goals: the numeric value to achieve';
comment on column goals.current_value is 'For target goals: current progress toward target';

-- Goal entries table: Tracks daily/periodic completions and progress for goals
create table goal_entries (
  id uuid primary key default uuid_generate_v4(),
  goal_id uuid references goals(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  entry_date date not null,
  completed boolean default false,
  value numeric,
  notes text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

comment on table goal_entries is 'Tracks individual entries/completions for goals';
comment on column goal_entries.entry_date is 'The date this entry applies to';
comment on column goal_entries.completed is 'Whether the goal was completed for this entry';
comment on column goal_entries.value is 'Numeric value for target-type goals';

-- Milestones table: Sub-tasks for milestone-type goals
create table milestones (
  id uuid primary key default uuid_generate_v4(),
  goal_id uuid references goals(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  completed boolean default false,
  due_date date,
  sort_order integer default 0,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

comment on table milestones is 'Individual milestones/sub-tasks within a milestone-type goal';
comment on column milestones.sort_order is 'Order in which milestones should be displayed';

-- Investments table: Tracks user financial investments
create table investments (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  investment_type text not null,
  principal numeric not null,
  current_value numeric not null,
  interest_rate numeric,
  start_date date not null,
  notes text,
  color text default '#10b981',
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

comment on table investments is 'Tracks user financial investments';
comment on column investments.investment_type is 'Type of investment (e.g., stocks, bonds, crypto, savings)';
comment on column investments.principal is 'Initial amount invested';
comment on column investments.current_value is 'Current value of the investment';
comment on column investments.interest_rate is 'Expected or actual interest/return rate';

-- Investment history table: Historical value tracking for investments
create table investment_history (
  id uuid primary key default uuid_generate_v4(),
  investment_id uuid references investments(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  recorded_date date not null,
  value numeric not null,
  created_at timestamp with time zone default now()
);

comment on table investment_history is 'Historical value records for investments over time';
comment on column investment_history.recorded_date is 'Date when this value was recorded';
comment on column investment_history.value is 'Value of the investment at the recorded date';

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================

-- Enable Row Level Security on all tables
alter table goals enable row level security;
alter table goal_entries enable row level security;
alter table milestones enable row level security;
alter table investments enable row level security;
alter table investment_history enable row level security;

-- RLS policies for goals table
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

-- RLS policies for goal_entries table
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

-- RLS policies for milestones table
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

-- RLS policies for investments table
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

-- RLS policies for investment_history table
create policy "Users can view own investment history"
  on investment_history for select
  using (auth.uid() = user_id);

create policy "Users can insert own investment history"
  on investment_history for insert
  with check (auth.uid() = user_id);

create policy "Users can update own investment history"
  on investment_history for update
  using (auth.uid() = user_id);

create policy "Users can delete own investment history"
  on investment_history for delete
  using (auth.uid() = user_id);

-- ============================================================================
-- INDEXES
-- ============================================================================

-- Indexes for goals table
create index goals_user_id_idx on goals(user_id);
create index goals_status_idx on goals(status);
create index goals_goal_type_idx on goals(goal_type);
create index goals_due_date_idx on goals(due_date);

-- Indexes for goal_entries table
create index goal_entries_goal_id_idx on goal_entries(goal_id);
create index goal_entries_user_id_idx on goal_entries(user_id);
create index goal_entries_entry_date_idx on goal_entries(entry_date);
create index goal_entries_goal_date_idx on goal_entries(goal_id, entry_date);

-- Indexes for milestones table
create index milestones_goal_id_idx on milestones(goal_id);
create index milestones_user_id_idx on milestones(user_id);
create index milestones_sort_order_idx on milestones(goal_id, sort_order);

-- Indexes for investments table
create index investments_user_id_idx on investments(user_id);
create index investments_type_idx on investments(investment_type);
create index investments_start_date_idx on investments(start_date);

-- Indexes for investment_history table
create index investment_history_investment_id_idx on investment_history(investment_id);
create index investment_history_user_id_idx on investment_history(user_id);
create index investment_history_recorded_date_idx on investment_history(recorded_date);
create index investment_history_investment_date_idx on investment_history(investment_id, recorded_date);

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Function to automatically update the updated_at timestamp
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Apply updated_at trigger to goals table
create trigger update_goals_updated_at
  before update on goals
  for each row
  execute function update_updated_at_column();

-- Apply updated_at trigger to goal_entries table
create trigger update_goal_entries_updated_at
  before update on goal_entries
  for each row
  execute function update_updated_at_column();

-- Apply updated_at trigger to milestones table
create trigger update_milestones_updated_at
  before update on milestones
  for each row
  execute function update_updated_at_column();

-- Apply updated_at trigger to investments table
create trigger update_investments_updated_at
  before update on investments
  for each row
  execute function update_updated_at_column();
