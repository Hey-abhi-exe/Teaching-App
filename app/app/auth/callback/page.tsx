'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'
import toast from 'react-hot-toast'
import { GraduationCap } from 'lucide-react'
import { motion } from 'framer-motion'

export default function AuthCallbackPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [status, setStatus] = useState('Processing your login...')

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        setStatus('Verifying authentication...')
        
        // Get the session from the OAuth callback
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()
        
        if (sessionError) {
          console.error('❌ Session error:', sessionError)
          toast.error('Authentication failed: ' + sessionError.message)
          setTimeout(() => router.push('/login'), 2000)
          return
        }

        if (!session || !session.user) {
          console.error('❌ No session or user found')
          toast.error('Authentication failed: No user found')
          setTimeout(() => router.push('/login'), 2000)
          return
        }

        console.log('✅ OAuth session verified, user ID:', session.user.id)
        setStatus('Setting up your profile...')

        const userId = session.user.id
        const userEmail = session.user.email || ''
        const userName = session.user.user_metadata?.full_name || 
                        session.user.user_metadata?.name || 
                        userEmail.split('@')[0] || 
                        'User'

        // Check if profile exists
        let { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role, name, email')
          .eq('id', userId)
          .maybeSingle()

        console.log('📋 Profile check:', profile)
        console.log('❌ Profile error:', profileError)

        // If profile doesn't exist, create it
        if (!profile && !profileError) {
          console.log('⚠️ Profile not found, creating default profile...')
          
          const { data: newProfile, error: createError } = await supabase
            .from('profiles')
            .insert({
              id: userId,
              email: userEmail,
              name: userName,
              role: 'student' // Default role for new users
            })
            .select('role, name, email')
            .single()

          if (createError) {
            console.error('❌ Profile creation error:', createError)
            
            if (createError.code === '42501' || createError.message.includes('row-level security')) {
              toast.error('RLS Policy Error: Please run rls_policies.sql in Supabase SQL Editor')
            } else {
              toast.error('Error creating profile: ' + createError.message)
            }
            setTimeout(() => router.push('/login'), 2000)
            return
          }

          profile = newProfile
          console.log('✅ Profile created:', profile)
        }

        if (profileError && profileError.code !== 'PGRST116') {
          console.error('❌ Profile fetch error:', profileError)
          toast.error('Error loading profile: ' + profileError.message)
          setTimeout(() => router.push('/login'), 2000)
          return
        }

        if (!profile) {
          console.error('❌ No profile found and could not create')
          toast.error('Profile not found. Please contact support.')
          setTimeout(() => router.push('/login'), 2000)
          return
        }

        console.log('✅ Profile found, role:', profile.role)
        setStatus('Redirecting to your dashboard...')

        // If no role is set, default to student and update profile
        if (!profile.role) {
          console.log('⚠️ No role set, defaulting to student')
          const { error: updateError } = await supabase
            .from('profiles')
            .update({ role: 'student' })
            .eq('id', userId)
          
          if (!updateError) {
            profile.role = 'student'
            console.log('✅ Role updated to student')
          } else {
            console.error('❌ Failed to update role:', updateError)
          }
        }

        toast.success('Welcome! 🎉')
        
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
        
        // Use hard redirect
        window.location.href = redirectPath
      } catch (error: any) {
        console.error('❌ Auth callback error:', error)
        toast.error('Authentication failed: ' + error.message)
        setTimeout(() => router.push('/login'), 2000)
      }
    }

    handleAuthCallback()
  }, [router])

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20">
      <div className="w-full max-w-md text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="inline-block mb-4"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center mx-auto">
              <GraduationCap className="w-8 h-8 text-white" />
            </div>
          </motion.div>
          <h1 className="text-2xl font-bold text-text-primary mb-2">
            {status}
          </h1>
          <p className="text-text-secondary">
            Please wait while we set things up...
          </p>
        </motion.div>
      </div>
    </div>
  )
}

