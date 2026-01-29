'use server'

import { createClient } from '@/lib/supabase/server'
import { GoalEntry, Milestone } from '@/types'
import { revalidatePath } from 'next/cache'

/**
 * Fetch all goal entries across all goals within a date range
 * Used for calendar view to show habit completions across all habits
 */
export async function getAllGoalEntries(
  startDate: string,
  endDate: string
): Promise<GoalEntry[]> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  const { data, error } = await supabase
    .from('goal_entries')
    .select('*')
    .eq('user_id', user.id)
    .eq('completed', true)
    .gte('entry_date', startDate)
    .lte('entry_date', endDate)
    .order('entry_date', { ascending: true })

  if (error) {
    throw new Error(error.message)
  }

  return data || []
}

/**
 * Fetch goal entries for a specific goal within a date range
 */
export async function getGoalEntries(
  goalId: string,
  startDate: string,
  endDate: string
): Promise<GoalEntry[]> {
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

/**
 * Toggle a goal entry for a specific date
 * Creates a new entry if it doesn't exist, toggles completion if it does
 */
export async function toggleGoalEntry(
  goalId: string,
  date: string
): Promise<GoalEntry> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  // Check if entry exists for this date
  const { data: existingEntry } = await supabase
    .from('goal_entries')
    .select('*')
    .eq('goal_id', goalId)
    .eq('user_id', user.id)
    .eq('entry_date', date)
    .single()

  if (existingEntry) {
    // Toggle the completion status
    const { data, error } = await supabase
      .from('goal_entries')
      .update({
        completed: !existingEntry.completed,
        updated_at: new Date().toISOString(),
      })
      .eq('id', existingEntry.id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) {
      throw new Error(error.message)
    }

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
        value: null,
        notes: null,
      })
      .select()
      .single()

    if (error) {
      throw new Error(error.message)
    }

    revalidatePath(`/goals/${goalId}`)
    return data
  }
}

/**
 * Update the progress value for a target-type goal
 */
export async function updateGoalProgress(
  goalId: string,
  value: number
): Promise<void> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  // Update the goal's current_value
  const { error } = await supabase
    .from('goals')
    .update({
      current_value: value,
      updated_at: new Date().toISOString(),
    })
    .eq('id', goalId)
    .eq('user_id', user.id)

  if (error) {
    throw new Error(error.message)
  }

  // Also create a goal entry to track this update
  const today = new Date().toISOString().split('T')[0]
  await supabase
    .from('goal_entries')
    .upsert({
      goal_id: goalId,
      user_id: user.id,
      entry_date: today,
      completed: false,
      value: value,
      notes: null,
    }, {
      onConflict: 'goal_id,user_id,entry_date',
    })

  revalidatePath(`/goals/${goalId}`)
  revalidatePath('/goals')
}

/**
 * Get milestones for a specific goal
 */
export async function getMilestones(goalId: string): Promise<Milestone[]> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  const { data, error } = await supabase
    .from('milestones')
    .select('*')
    .eq('goal_id', goalId)
    .eq('user_id', user.id)
    .order('sort_order', { ascending: true })

  if (error) {
    throw new Error(error.message)
  }

  return data || []
}

/**
 * Add a new milestone to a goal
 */
export async function addMilestone(
  goalId: string,
  title: string,
  dueDate: string | null
): Promise<Milestone> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  // Get the highest sort_order for this goal
  const { data: existingMilestones } = await supabase
    .from('milestones')
    .select('sort_order')
    .eq('goal_id', goalId)
    .eq('user_id', user.id)
    .order('sort_order', { ascending: false })
    .limit(1)

  const nextSortOrder = existingMilestones?.[0]?.sort_order ?? -1
  const sortOrder = nextSortOrder + 1

  const { data, error } = await supabase
    .from('milestones')
    .insert({
      goal_id: goalId,
      user_id: user.id,
      title,
      completed: false,
      due_date: dueDate,
      sort_order: sortOrder,
    })
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath(`/goals/${goalId}`)
  return data
}

/**
 * Toggle a milestone's completion status
 */
export async function toggleMilestone(milestoneId: string): Promise<Milestone> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  // Get the current milestone
  const { data: existing, error: fetchError } = await supabase
    .from('milestones')
    .select('*')
    .eq('id', milestoneId)
    .eq('user_id', user.id)
    .single()

  if (fetchError || !existing) {
    throw new Error('Milestone not found')
  }

  // Toggle completion
  const { data, error } = await supabase
    .from('milestones')
    .update({
      completed: !existing.completed,
      updated_at: new Date().toISOString(),
    })
    .eq('id', milestoneId)
    .eq('user_id', user.id)
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath(`/goals/${existing.goal_id}`)
  return data
}

/**
 * Delete a milestone
 */
export async function deleteMilestone(milestoneId: string): Promise<void> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  // Get the milestone first to know which goal to revalidate
  const { data: milestone } = await supabase
    .from('milestones')
    .select('goal_id')
    .eq('id', milestoneId)
    .eq('user_id', user.id)
    .single()

  const { error } = await supabase
    .from('milestones')
    .delete()
    .eq('id', milestoneId)
    .eq('user_id', user.id)

  if (error) {
    throw new Error(error.message)
  }

  if (milestone) {
    revalidatePath(`/goals/${milestone.goal_id}`)
  }
}
