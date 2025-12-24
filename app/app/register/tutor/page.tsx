'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { PremiumButton } from '@/components/ui/PremiumButton'
import { PremiumInput } from '@/components/ui/PremiumInput'
import { GlassCard } from '@/components/ui/GlassCard'
import { signUp } from '@/lib/auth'
import { supabase } from '@/lib/supabaseClient'
import toast from 'react-hot-toast'
import { 
  User, 
  Mail, 
  Lock, 
  GraduationCap, 
  BookOpen, 
  DollarSign, 
  Award,
  ArrowRight,
  Check,
  Sparkles
} from 'lucide-react'

export default function TutorRegisterPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    bio: '',
    subjects: '',
    hourlyRate: '',
    qualifications: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      console.log('📝 Starting tutor registration...')
      
      // Sign up user
      const result = await signUp(formData.email, formData.password, formData.name)
      console.log('📦 SignUp result:', result)
      
      if (!result.success || !result.data?.user) {
        console.error('❌ SignUp failed:', result.error)
        throw new Error(result.error || 'User creation failed')
      }

      const userId = result.data.user.id
      if (!userId) {
        console.error('❌ User ID not found')
        throw new Error('User ID not found')
      }

      console.log('✅ User created, ID:', userId)

      // Create profile
      console.log('📋 Creating profile...')
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: userId,
          email: formData.email,
          name: formData.name,
          role: 'tutor'
        })
        .select()
        .single()

      console.log('📋 Profile result:', profileData)
      console.log('❌ Profile error:', profileError)

      if (profileError) {
        console.error('❌ Profile creation failed:', profileError)
        throw new Error('Profile creation failed: ' + profileError.message)
      }

      // Create tutor profile
      console.log('👨‍🏫 Creating tutor record...')
      const { data: tutorData, error: tutorError } = await supabase
        .from('tutors')
        .insert({
          user_id: userId,
          bio: formData.bio,
          subjects: formData.subjects ? formData.subjects.split(',').map(s => s.trim()) : [],
          hourly_rate: parseFloat(formData.hourlyRate) || 0,
          qualifications: formData.qualifications ? formData.qualifications.split(',').map(q => q.trim()) : [],
          status: 'pending'
        })
        .select()
        .single()

      console.log('👨‍🏫 Tutor result:', tutorData)
      console.log('❌ Tutor error:', tutorError)

      if (tutorError) {
        console.error('❌ Tutor creation failed:', tutorError)
        throw new Error('Tutor profile creation failed: ' + tutorError.message)
      }

      // Create wallet
      console.log('💰 Creating wallet...')
      const { error: walletError } = await supabase
        .from('wallets')
        .insert({
          user_id: userId,
          type: 'tutor',
          balance: 0
        })

      if (walletError) {
        console.warn('⚠️ Wallet creation failed:', walletError)
        // Don't throw, wallet can be created later
      }

      console.log('✅ Registration complete!')
      toast.success('Account created! Waiting for verification. ✅')
      
      // Wait a bit then redirect
      setTimeout(() => {
        router.push('/login')
      }, 1000)
    } catch (error: any) {
      console.error('❌ Registration error:', error)
      toast.error(error.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const benefits = [
    'Earn while teaching',
    'Set your own rates',
    'Flexible schedule',
    'Verified profile badge',
    'Secure payments',
    'Performance analytics'
  ]

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20">
      <div className="w-full max-w-6xl grid md:grid-cols-2 gap-8">
        {/* Left Side - Benefits */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          className="hidden md:flex flex-col justify-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="mb-8"
          >
            <div className="w-20 h-20 rounded-2xl bg-gradient-primary flex items-center justify-center mb-6">
              <Sparkles className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-4xl font-bold text-text-primary mb-4">
              Become a Verified Tutor
            </h2>
            <p className="text-text-secondary text-lg mb-8">
              Share your expertise and help students excel. Build your reputation and earn.
            </p>
          </motion.div>

          <div className="space-y-4">
            {benefits.map((benefit, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
                className="flex items-center gap-3"
              >
                <div className="w-8 h-8 rounded-lg bg-success/20 flex items-center justify-center flex-shrink-0">
                  <Check className="w-5 h-5 text-success" />
                </div>
                <span className="text-text-primary">{benefit}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Right Side - Form */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full"
        >
          <GlassCard>
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-text-primary mb-2">
                Create Tutor Account
              </h1>
              <p className="text-text-secondary">
                Start teaching and earning today
              </p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <PremiumInput
                label="Full Name"
                required
                icon={<User className="w-5 h-5" />}
                placeholder="Dr. John Doe"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />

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
                minLength={6}
                icon={<Lock className="w-5 h-5" />}
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />

              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Bio
                </label>
                <textarea
                  className="w-full px-4 py-3 glass rounded-xl text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background transition-smooth border border-white/10"
                  rows={3}
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Tell students about your teaching experience..."
                />
              </div>

              <PremiumInput
                label="Subjects (comma separated)"
                icon={<BookOpen className="w-5 h-5" />}
                placeholder="Mathematics, Physics, Chemistry"
                value={formData.subjects}
                onChange={(e) => setFormData({ ...formData, subjects: e.target.value })}
              />

              <PremiumInput
                label="Hourly Rate (₹)"
                type="number"
                icon={<DollarSign className="w-5 h-5" />}
                placeholder="500"
                value={formData.hourlyRate}
                onChange={(e) => setFormData({ ...formData, hourlyRate: e.target.value })}
              />

              <PremiumInput
                label="Qualifications (comma separated)"
                icon={<Award className="w-5 h-5" />}
                placeholder="B.Tech, M.Tech, Ph.D"
                value={formData.qualifications}
                onChange={(e) => setFormData({ ...formData, qualifications: e.target.value })}
              />

              <PremiumButton 
                type="submit" 
                className="w-full" 
                loading={loading}
                size="lg"
              >
                Create Account
                <ArrowRight className="w-5 h-5 ml-2 inline" />
              </PremiumButton>

              <div className="text-center pt-4 border-t border-white/10">
                <p className="text-text-secondary text-sm mb-4">
                  Already have an account?
                </p>
                <Link href="/login">
                  <PremiumButton variant="outline" size="sm" className="w-full">
                    Sign In Instead
                  </PremiumButton>
                </Link>
              </div>
            </form>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  )
}
