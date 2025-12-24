import { createClient } from '@supabase/supabase-js'

// Get environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

// Validate environment variables
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Supabase environment variables missing!')
  console.error('Please add to .env.local:')
  console.error('  NEXT_PUBLIC_SUPABASE_URL=your-url')
  console.error('  NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key')
}

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
})

// For API routes (server-side) - same client, no special config needed
export const supabaseAdmin = supabase

// Test function to fetch any table row
export async function testSupabaseConnection() {
  try {
    console.log('🧪 Testing Supabase connection...')
    console.log('📍 URL:', supabaseUrl ? '✅ Set' : '❌ Missing')
    console.log('🔑 Key:', supabaseAnonKey ? '✅ Set' : '❌ Missing')
    
    if (!supabaseUrl || !supabaseAnonKey) {
      return { 
        success: false, 
        error: 'Environment variables not set',
        data: null 
      }
    }
    
    // Try to fetch from profiles table (or any table you have)
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .limit(1)
    
    if (error) {
      console.error('❌ Supabase test failed:', error.message)
      console.error('💡 Make sure:')
      console.error('   1. Database schema is run in Supabase')
      console.error('   2. Table "profiles" exists')
      console.error('   3. RLS policies allow read access')
      return { success: false, error: error.message, data: null }
    }
    
    console.log('✅ Supabase connection successful!')
    console.log('📊 Sample data:', data)
    return { success: true, data, error: null }
  } catch (error: any) {
    console.error('❌ Supabase test error:', error.message)
    return { success: false, error: error.message, data: null }
  }
}
