'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { PremiumButton } from '@/components/ui/PremiumButton'
import { PremiumInput } from '@/components/ui/PremiumInput'
import { GlassCard } from '@/components/ui/GlassCard'
import { signIn, signInWithGoogle } from '@/lib/auth'
import { supabase } from '@/lib/supabaseClient'
import toast from 'react-hot-toast'
import { Mail, Lock, GraduationCap, ArrowRight } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      console.log('🔐 Attempting login for:', formData.email)
      
      const result = await signIn(formData.email, formData.password)
      console.log('📦 SignIn result:', result)
      
      if (!result.success) {
        console.error('❌ SignIn failed:', result.error)
        throw new Error(result.error || 'Login failed')
      }

      if (!result.data?.user?.id) {
        console.error('❌ No user ID in result:', result.data)
        throw new Error('User ID not found in response')
      }

      console.log('✅ SignIn successful, user ID:', result.data.user.id)

      // Get user profile to check role
      console.log('🔍 Fetching profile for user:', result.data.user.id)
      
      let { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role, name, email')
        .eq('id', result.data.user.id)
        .maybeSingle()

      console.log('📋 Profile data:', profile)
      console.log('❌ Profile error:', profileError)

      // If profile doesn't exist, try to create it
      if (!profile && !profileError) {
        console.log('⚠️ Profile not found, attempting to create default profile...')
        console.log('⚠️ Note: This requires RLS INSERT policy. If it fails, run rls_policies.sql in Supabase')
        
        const { data: newProfile, error: createError } = await supabase
          .from('profiles')
          .insert({
            id: result.data.user.id,
            email: result.data.user.email || formData.email,
            name: result.data.user.user_metadata?.name || result.data.user.email?.split('@')[0] || 'User',
            role: 'student' // Default role
          })
          .select('role, name, email')
          .single()

        if (createError) {
          console.error('❌ Profile creation error:', createError)
          console.error('❌ Error code:', createError.code)
          console.error('❌ Error details:', createError)
          
          if (createError.code === '42501' || createError.message.includes('row-level security')) {
            toast.error('RLS Policy Error: Please run rls_policies.sql in Supabase SQL Editor')
          } else {
            toast.error('Error creating profile: ' + createError.message)
          }
          setLoading(false)
          return
        }

        profile = newProfile
        console.log('✅ Profile created:', profile)
      }

      if (profileError && profileError.code !== 'PGRST116') {
        console.error('❌ Profile fetch error:', profileError)
        toast.error('Error loading profile: ' + profileError.message)
        setLoading(false)
        return
      }

      if (!profile) {
        console.error('❌ No profile found and could not create')
        toast.error('Profile not found. Please contact support.')
        setLoading(false)
        return
      }

      console.log('✅ Profile found, role:', profile.role)
      
      // If no role is set, default to student and update profile
      if (!profile.role) {
        console.log('⚠️ No role set, defaulting to student')
        const { error: updateError } = await supabase
          .from('profiles')
          .update({ role: 'student' })
          .eq('id', result.data.user.id)
        
        if (!updateError) {
          profile.role = 'student'
          console.log('✅ Role updated to student')
        } else {
          console.error('❌ Failed to update role:', updateError)
        }
      }
      
      toast.success('Welcome back! 🎉')
      setLoading(false) // Stop loading
      
      // Determine redirect path
      let redirectPath = '/'
      if (profile.role === 'admin') {
        redirectPath = '/admin/dashboard'
      } else if (profile.role === 'student') {
        redirectPath = '/student/dashboard'
      } else if (profile.role === 'tutor' || profile.role === 'teacher') {
        redirectPath = '/tutor/dashboard'
      }
      
      console.log('🚀 Redirecting to:', redirectPath)
      
      // Use hard redirect to ensure it works
      window.location.href = redirectPath
    } catch (error: any) {
      console.error('❌ Login error:', error)
      toast.error(error.message || 'Login failed')
      setLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    setGoogleLoading(true)
    try {
      console.log('🔐 Attempting Google login...')
      
      const result = await signInWithGoogle()
      
      if (!result.success) {
        console.error('❌ Google login failed:', result.error)
        toast.error(result.error || 'Google login failed')
        setGoogleLoading(false)
        return
      }

      console.log('✅ Google login initiated, redirecting...')
      // The OAuth flow will redirect to /auth/callback
      // Don't set loading to false here as we're redirecting
    } catch (error: any) {
      console.error('❌ Google login error:', error)
      toast.error(error.message || 'Google login failed')
      setGoogleLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20">
      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <motion.div
            whileHover={{ rotate: 360 }}
            transition={{ duration: 0.5 }}
            className="inline-block mb-4"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center mx-auto">
              <GraduationCap className="w-8 h-8 text-white" />
            </div>
          </motion.div>
          <h1 className="text-4xl font-bold text-text-primary mb-2">
            Welcome Back
          </h1>
          <p className="text-text-secondary">
            Sign in to continue your learning journey
          </p>
        </motion.div>
        
        <GlassCard>
          <form onSubmit={handleSubmit} className="space-y-6">
            <PremiumInput
              label="Email Address"
              type="email"
              required
              icon={<Mail className="w-5 h-5" />}
              placeholder="you@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            
            <PremiumInput
              label="Password"
              type="password"
              required
              icon={<Lock className="w-5 h-5" />}
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />

            <PremiumButton 
              type="submit" 
              className="w-full" 
              loading={loading}
            >
              Sign In
              <ArrowRight className="w-5 h-5 ml-2 inline" />
            </PremiumButton>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-background text-text-secondary">Or continue with</span>
              </div>
            </div>

            <PremiumButton
              type="button"
              variant="outline"
              className="w-full"
              onClick={handleGoogleLogin}
              loading={googleLoading}
              disabled={loading || googleLoading}
            >
              <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </PremiumButton>

            <div className="text-center pt-4 border-t border-white/10">
              <p className="text-text-secondary text-sm mb-4">
                Don't have an account?
              </p>
              <div className="flex gap-3 justify-center">
                <Link href="/register/student">
                  <PremiumButton variant="outline" size="sm">
                    Student Signup
                  </PremiumButton>
                </Link>
                <Link href="/register/tutor">
                  <PremiumButton variant="outline" size="sm">
                    Tutor Signup
                  </PremiumButton>
                </Link>
              </div>
            </div>
          </form>
        </GlassCard>
      </div>
    </div>
  )
}
