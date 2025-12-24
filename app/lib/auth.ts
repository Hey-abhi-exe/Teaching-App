import { supabase } from './supabaseClient'

// Auth helper functions

/**
 * Sign up a new user
 */
export async function signUp(email: string, password: string, name: string) {
  try {
    console.log('📝 Signing up user:', email)
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
        },
      },
    })

    if (error) {
      console.error('❌ Sign up error:', error.message)
      return { success: false, error: error.message, data: null }
    }

    console.log('✅ Sign up successful!')
    return { success: true, data, error: null }
  } catch (error: any) {
    console.error('❌ Sign up exception:', error.message)
    return { success: false, error: error.message, data: null }
  }
}

/**
 * Sign in an existing user
 */
export async function signIn(email: string, password: string) {
  try {
    console.log('🔐 Signing in user:', email)
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      console.error('❌ Sign in error:', error.message)
      console.error('❌ Error details:', error)
      return { success: false, error: error.message, data: null }
    }

    console.log('✅ Sign in successful!')
    console.log('📦 User data:', data?.user)
    console.log('📦 Session data:', data?.session)
    console.log('📦 User ID:', data?.user?.id)
    
    // Verify user exists
    if (!data?.user) {
      console.error('❌ No user in response')
      return { success: false, error: 'No user data received', data: null }
    }

    return { success: true, data, error: null }
  } catch (error: any) {
    console.error('❌ Sign in exception:', error.message)
    console.error('❌ Exception details:', error)
    return { success: false, error: error.message, data: null }
  }
}

/**
 * Sign out current user
 */
export async function signOut() {
  try {
    console.log('👋 Signing out user...')
    
    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error('❌ Sign out error:', error.message)
      return { success: false, error: error.message }
    }

    console.log('✅ Sign out successful!')
    return { success: true, error: null }
  } catch (error: any) {
    console.error('❌ Sign out exception:', error.message)
    return { success: false, error: error.message }
  }
}

/**
 * Get current user
 */
export async function getCurrentUser() {
  try {
    const { data: { user }, error } = await supabase.auth.getUser()

    if (error) {
      console.error('❌ Get user error:', error.message)
      return { success: false, user: null, error: error.message }
    }

    return { success: true, user, error: null }
  } catch (error: any) {
    console.error('❌ Get user exception:', error.message)
    return { success: false, user: null, error: error.message }
  }
}

/**
 * Get current session
 */
export async function getCurrentSession() {
  try {
    const { data: { session }, error } = await supabase.auth.getSession()

    if (error) {
      console.error('❌ Get session error:', error.message)
      return { success: false, session: null, error: error.message }
    }

    return { success: true, session, error: null }
  } catch (error: any) {
    console.error('❌ Get session exception:', error.message)
    return { success: false, session: null, error: error.message }
  }
}

/**
 * Sign in with Google OAuth
 */
export async function signInWithGoogle() {
  try {
    console.log('🔐 Signing in with Google...')
    
    // Get the current origin (works in browser)
    const redirectTo = typeof window !== 'undefined' 
      ? `${window.location.origin}/auth/callback`
      : '/auth/callback'
    
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    })

    if (error) {
      console.error('❌ Google sign in error:', error.message)
      return { success: false, error: error.message, data: null }
    }

    console.log('✅ Google sign in initiated!')
    console.log('📦 Redirect URL:', redirectTo)
    return { success: true, data, error: null }
  } catch (error: any) {
    console.error('❌ Google sign in exception:', error.message)
    return { success: false, error: error.message, data: null }
  }
}

/**
 * Listen to auth state changes
 */
export function onAuthStateChange(callback: (user: any) => void) {
  return supabase.auth.onAuthStateChange((event, session) => {
    console.log('🔄 Auth state changed:', event)
    callback(session?.user || null)
  })
}
