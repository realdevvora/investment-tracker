'use server'

import { createClient } from '@/lib/supabase/server'
import { Goal, GoalInsert, GoalUpdate } from '@/types'
import { revalidatePath } from 'next/cache'

/**
 * Fetch all goals for the current authenticated user
 * Returns goals sorted by creation date (newest first)
 */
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

/**
 * Create a new goal for the current authenticated user
 * Automatically assigns the user_id and revalidates the goals page
 */
export async function createGoal(
  goal: Omit<GoalInsert, 'user_id'>
): Promise<Goal> {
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

/**
 * Update an existing goal
 * Only updates the goal if it belongs to the current user
 */
export async function updateGoal(
  id: string,
  updates: GoalUpdate
): Promise<Goal> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  const { data, error } = await supabase
    .from('goals')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/goals')
  revalidatePath(`/goals/${id}`)
  return data
}

/**
 * Delete a goal
 * Only deletes the goal if it belongs to the current user
 */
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
