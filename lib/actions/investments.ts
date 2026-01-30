'use server'

import { createClient } from '@/lib/supabase/server'
import { Investment, InvestmentInsert, InvestmentUpdate } from '@/types'
import { revalidatePath } from 'next/cache'

/**
 * Fetch all investments for the current authenticated user
 * Returns investments sorted by creation date (newest first)
 */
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

/**
 * Create a new investment for the current authenticated user
 * Automatically assigns the user_id and revalidates the finances page
 */
export async function createInvestment(
  investment: Omit<InvestmentInsert, 'user_id'>
): Promise<Investment> {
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

/**
 * Update an existing investment
 * Only updates the investment if it belongs to the current user
 */
export async function updateInvestment(
  id: string,
  updates: InvestmentUpdate
): Promise<Investment> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  const { data, error } = await supabase
    .from('investments')
    .update({ ...updates, updated_at: new Date().toISOString() })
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

/**
 * Delete an investment
 * Only deletes the investment if it belongs to the current user
 */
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
