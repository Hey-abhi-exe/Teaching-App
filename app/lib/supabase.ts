// This file is deprecated - use supabaseClient.ts instead
// Keeping for backward compatibility
export { supabase, supabaseAdmin } from './supabaseClient'

// For API routes, use the same client
import { supabase as supabaseClient } from './supabaseClient'
export const supabaseAdmin = supabaseClient

