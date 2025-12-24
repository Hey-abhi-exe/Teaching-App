/**
 * Test Supabase Connection
 * 
 * Run this to test your Supabase setup:
 * 
 * In a component or page:
 * import { testSupabaseConnection } from '@/lib/supabaseClient'
 * 
 * useEffect(() => {
 *   testSupabaseConnection()
 * }, [])
 */

import { testSupabaseConnection } from './supabaseClient'

// Export for easy testing
export { testSupabaseConnection }

// Example usage in a page:
/*
'use client'

import { useEffect } from 'react'
import { testSupabaseConnection } from '@/lib/supabaseClient'

export default function TestPage() {
  useEffect(() => {
    testSupabaseConnection().then(result => {
      if (result.success) {
        console.log('✅ Connection test passed!')
      } else {
        console.error('❌ Connection test failed:', result.error)
      }
    })
  }, [])

  return <div>Check console for test results</div>
}
*/

