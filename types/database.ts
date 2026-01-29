/**
 * TypeScript types for Goal Helper database models
 * These types match the database schema defined in supabase/migrations/001_initial_schema.sql
 */

// ============================================================================
// ENUMS / UNION TYPES
// ============================================================================

/**
 * Type of goal: habit (recurring), target (numeric goal), milestone (checklist)
 */
export type GoalType = 'habit' | 'target' | 'milestone'

/**
 * Current status of a goal
 */
export type GoalStatus = 'active' | 'completed' | 'paused' | 'archived'

/**
 * Frequency for habit-type goals
 */
export type Frequency = 'daily' | 'weekly' | 'monthly'

// ============================================================================
// BASE INTERFACES
// ============================================================================

/**
 * Goal interface matching the goals table
 */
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

/**
 * GoalEntry interface matching the goal_entries table
 * Tracks daily/periodic completions and progress for goals
 */
export interface GoalEntry {
  id: string
  goal_id: string
  user_id: string
  entry_date: string
  completed: boolean
  value: number | null
  notes: string | null
  created_at: string
  updated_at: string
}

/**
 * Milestone interface matching the milestones table
 * Sub-tasks for milestone-type goals
 */
export interface Milestone {
  id: string
  goal_id: string
  user_id: string
  title: string
  completed: boolean
  due_date: string | null
  sort_order: number
  created_at: string
  updated_at: string
}

/**
 * Investment interface matching the investments table
 * Tracks user financial investments
 */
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

/**
 * InvestmentHistory interface matching the investment_history table
 * Historical value tracking for investments
 */
export interface InvestmentHistory {
  id: string
  investment_id: string
  user_id: string
  recorded_date: string
  value: number
  created_at: string
}

// ============================================================================
// INSERT TYPES
// ============================================================================

/**
 * Type for inserting a new Goal (omits auto-generated fields)
 */
export type GoalInsert = Omit<Goal, 'id' | 'created_at' | 'updated_at'>

/**
 * Type for inserting a new GoalEntry (omits auto-generated fields)
 */
export type GoalEntryInsert = Omit<GoalEntry, 'id' | 'created_at' | 'updated_at'>

/**
 * Type for inserting a new Milestone (omits auto-generated fields)
 */
export type MilestoneInsert = Omit<Milestone, 'id' | 'created_at' | 'updated_at'>

/**
 * Type for inserting a new Investment (omits auto-generated fields)
 */
export type InvestmentInsert = Omit<Investment, 'id' | 'created_at' | 'updated_at'>

/**
 * Type for inserting a new InvestmentHistory (omits auto-generated fields)
 */
export type InvestmentHistoryInsert = Omit<InvestmentHistory, 'id' | 'created_at'>

// ============================================================================
// UPDATE TYPES
// ============================================================================

/**
 * Type for updating a Goal (partial, excludes immutable fields)
 */
export type GoalUpdate = Partial<Omit<Goal, 'id' | 'user_id' | 'created_at'>>

/**
 * Type for updating a GoalEntry (partial, excludes immutable fields)
 */
export type GoalEntryUpdate = Partial<Omit<GoalEntry, 'id' | 'user_id' | 'created_at'>>

/**
 * Type for updating a Milestone (partial, excludes immutable fields)
 */
export type MilestoneUpdate = Partial<Omit<Milestone, 'id' | 'user_id' | 'created_at'>>

/**
 * Type for updating an Investment (partial, excludes immutable fields)
 */
export type InvestmentUpdate = Partial<Omit<Investment, 'id' | 'user_id' | 'created_at'>>

/**
 * Type for updating an InvestmentHistory (partial, excludes immutable fields)
 */
export type InvestmentHistoryUpdate = Partial<Omit<InvestmentHistory, 'id' | 'user_id' | 'created_at'>>
