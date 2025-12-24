'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabaseClient'
import { getCurrentUser } from '@/lib/auth'
import { useProfile, useStudentData } from '@/lib/hooks/useSupabaseQuery'
import { GlassCard } from '@/components/ui/GlassCard'
import { AnimatedButton } from '@/components/ui/buttons/AnimatedButton'
import { AnimatedStatsCard } from '@/components/ui/cards/AnimatedCard'
import { ShimmerSkeleton, StatsSkeleton } from '@/components/ui/skeletons/ShimmerSkeleton'
import { FadeIn, SlideIn, StaggerContainer, StaggerItem } from '@/components/animations/MotionProvider'
import { TeacherCard } from '@/components/marketplace/TeacherCard'
import { ConversationsList } from '@/components/chat/ConversationsList'
import toast from 'react-hot-toast'
import { 
  BookOpen, 
  TrendingUp, 
  MessageSquare,
  History,
  Wallet,
  User,
  Search,
  Calendar,
  Star
} from 'lucide-react'

/**
 * Student Dashboard - Marketplace Version
 * Browse teachers, chat, book sessions
 */
export default function StudentDashboard() {
  const router = useRouter()
  const [recentBookings, setRecentBookings] = useState<any[]>([])
  const [myTeachers, setMyTeachers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [authChecked, setAuthChecked] = useState(false)

  // React Query hooks with caching
  const { data: user, isLoading: userLoading, error: userError } = useProfile()
  const { data: student, isLoading: studentLoading } = useStudentData(user?.id)

  // Auth check - only run once
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Check session first
        const { data: { session } } = await supabase.auth.getSession()
        
        if (!session) {
          console.log('❌ No session found, redirecting to login')
          window.location.href = '/login'
          return
        }

        console.log('✅ Session exists, user ID:', session.user.id)
        setAuthChecked(true)

        // Wait for profile to load (max 5 seconds)
        let attempts = 0
        const maxAttempts = 10 // 5 seconds total
        
        const checkProfile = setInterval(() => {
          attempts++
          
          if (user) {
            console.log('✅ Profile loaded:', user.name, 'role:', user.role)
            clearInterval(checkProfile)
            
            // Check role
            if (user.role && user.role !== 'student') {
              console.log('❌ User role is not student:', user.role)
              window.location.href = '/'
              return
            }
            
            // Allow access
            return
          }
          
          if (attempts >= maxAttempts) {
            console.log('❌ Profile not loaded after 5 seconds')
            clearInterval(checkProfile)
            // Try direct fetch
            supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single()
              .then(({ data: profileData, error: profileError }) => {
                if (profileError || !profileData) {
                  console.log('❌ Could not load profile')
                  window.location.href = '/login'
                } else {
                  console.log('✅ Profile loaded directly')
                  // Profile will be picked up by React Query
                }
              })
          }
        }, 500)
        
        return () => clearInterval(checkProfile)
      } catch (error: any) {
        console.error('❌ Auth check error:', error)
        window.location.href = '/login'
      }
    }

    if (!authChecked) {
      checkAuth()
    }
  }, [user, authChecked])

  useEffect(() => {
    if (user?.id) {
      loadDashboardData()
    }
  }, [user?.id])

  const loadDashboardData = async () => {
    if (!user?.id) return
    
    setLoading(true)
    try {
      // Load recent bookings
      const { data: bookings } = await supabase
        .from('bookings')
        .select('*, teachers(*, profiles:user_id(*))')
        .eq('student_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5)

      setRecentBookings(bookings || [])

      // Load my teachers (teachers I've booked with)
      const { data: teachers } = await supabase
        .from('bookings')
        .select('teachers(*, profiles:user_id(*))')
        .eq('student_id', user.id)
        .eq('status', 'completed')
        .limit(10)

      const uniqueTeachers = Array.from(
        new Map((teachers || []).map((b: any) => [b.teachers?.id, b.teachers])).values()
      ).filter(Boolean)

      setMyTeachers(uniqueTeachers)
    } catch (error: any) {
      console.error('Error loading dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  // Loading state
  if (!authChecked || userLoading || studentLoading) {
    return (
      <div className="min-h-screen py-8 px-4">
        <div className="container mx-auto max-w-7xl">
          <FadeIn>
            <ShimmerSkeleton className="h-10 w-64 mb-8" />
            <ShimmerSkeleton className="h-6 w-96 mb-8" />
          </FadeIn>
          <StatsSkeleton />
        </div>
      </div>
    )
  }

  // If user error or no user after loading
  if (userError || (!user && !userLoading)) {
    return (
      <div className="min-h-screen py-8 px-4 flex items-center justify-center">
        <div className="text-center">
          <p className="text-text-secondary">Redirecting to login...</p>
        </div>
      </div>
    )
  }

  // Check role - only redirect if explicitly not student
  if (user && user.role && user.role !== 'student') {
    return (
      <div className="min-h-screen py-8 px-4 flex items-center justify-center">
        <div className="text-center">
          <p className="text-text-secondary">Redirecting...</p>
        </div>
      </div>
    )
  }

  // If no user yet, show loading
  if (!user) {
    return (
      <div className="min-h-screen py-8 px-4">
        <div className="container mx-auto max-w-7xl">
          <FadeIn>
            <ShimmerSkeleton className="h-10 w-64 mb-8" />
            <ShimmerSkeleton className="h-6 w-96 mb-8" />
          </FadeIn>
          <StatsSkeleton />
        </div>
      </div>
    )
  }

  const greeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good Morning'
    if (hour < 18) return 'Good Afternoon'
    return 'Good Evening'
  }

  const totalSpent = recentBookings.reduce((sum, booking) => {
    return sum + (booking.teachers?.price_per_session || booking.teachers?.price_per_minute * 60 || 0)
  }, 0)

  return (
    <div className="min-h-screen py-8 px-4 bg-background">
      <div className="container mx-auto max-w-7xl">
        {/* Greeting */}
        <SlideIn direction="down">
          <h1 className="text-4xl font-bold text-text-primary mb-2">
            {greeting()}, {user?.name?.split(' ')[0] || 'Student'} 👋
          </h1>
          <p className="text-text-secondary">
            Find your perfect teacher and start learning today
          </p>
        </SlideIn>

        {/* Quick Actions */}
        <FadeIn delay={0.1}>
          <div className="flex gap-4 mb-8 flex-wrap">
            <Link href="/teachers">
              <AnimatedButton variant="primary" size="sm" icon={<Search className="w-4 h-4" />}>
                Browse Teachers
              </AnimatedButton>
            </Link>
            <Link href="/messages">
              <AnimatedButton variant="secondary" size="sm" icon={<MessageSquare className="w-4 h-4" />}>
                Messages
              </AnimatedButton>
            </Link>
            <Link href="/student/history">
              <AnimatedButton variant="secondary" size="sm" icon={<History className="w-4 h-4" />}>
                History
              </AnimatedButton>
            </Link>
            <Link href="/student/wallet">
              <AnimatedButton variant="secondary" size="sm" icon={<Wallet className="w-4 h-4" />}>
                Wallet
              </AnimatedButton>
            </Link>
            <Link href="/profile">
              <AnimatedButton variant="secondary" size="sm" icon={<User className="w-4 h-4" />}>
                Profile
              </AnimatedButton>
            </Link>
          </div>
        </FadeIn>

        {/* Stats */}
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StaggerItem>
            <AnimatedStatsCard
              title="Total Sessions"
              value={recentBookings.length}
              icon={BookOpen}
              delay={0.2}
            />
          </StaggerItem>
          <StaggerItem>
            <AnimatedStatsCard
              title="Total Spent"
              value={`₹${totalSpent}`}
              icon={TrendingUp}
              delay={0.3}
            />
          </StaggerItem>
          <StaggerItem>
            <AnimatedStatsCard
              title="My Teachers"
              value={myTeachers.length}
              icon={User}
              delay={0.4}
            />
          </StaggerItem>
          <StaggerItem>
            <AnimatedStatsCard
              title="Active Chats"
              value="0"
              icon={MessageSquare}
              delay={0.5}
            />
          </StaggerItem>
        </StaggerContainer>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* My Teachers */}
          <div className="lg:col-span-2">
            <FadeIn delay={0.3}>
              <GlassCard className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-text-primary flex items-center gap-2">
                    <User className="w-6 h-6 text-primary" />
                    My Teachers
                  </h2>
                  <Link href="/teachers">
                    <AnimatedButton variant="secondary" size="sm">
                      Browse All
                    </AnimatedButton>
                  </Link>
                </div>
                {loading ? (
                  <div className="space-y-4">
                    {[1, 2].map(i => (
                      <ShimmerSkeleton key={i} className="h-32 w-full" />
                    ))}
                  </div>
                ) : myTeachers.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-text-secondary mb-4">No teachers yet</p>
                    <Link href="/teachers">
                      <AnimatedButton variant="primary">
                        Find Teachers
                      </AnimatedButton>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {myTeachers.slice(0, 3).map((teacher, i) => (
                      <motion.div
                        key={teacher.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                      >
                        <Link href={`/teachers/${teacher.id}`}>
                          <div className="p-4 rounded-xl glass hover:glass-strong transition-all cursor-pointer">
                            <div className="flex items-center gap-4">
                              <div className="w-16 h-16 rounded-xl bg-gradient-primary flex items-center justify-center overflow-hidden">
                                {teacher.profile_picture ? (
                                  <img src={teacher.profile_picture} alt={teacher.full_name} className="w-full h-full object-cover" />
                                ) : (
                                  <span className="text-white font-bold text-xl">
                                    {teacher.full_name?.charAt(0)}
                                  </span>
                                )}
                              </div>
                              <div className="flex-1">
                                <h3 className="font-semibold text-text-primary mb-1">
                                  {teacher.full_name}
                                </h3>
                                <div className="flex items-center gap-2 text-sm text-text-secondary">
                                  <Star className="w-4 h-4 fill-accent text-accent" />
                                  <span>{teacher.average_rating?.toFixed(1) || '0.0'}</span>
                                  <span>•</span>
                                  <span>{teacher.subjects?.slice(0, 2).join(', ')}</span>
                                </div>
                              </div>
                              <AnimatedButton variant="secondary" size="sm">
                                View
                              </AnimatedButton>
                            </div>
                          </div>
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                )}
              </GlassCard>
            </FadeIn>

            {/* Recent Bookings */}
            <FadeIn delay={0.4}>
              <GlassCard className="p-6 mt-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-text-primary flex items-center gap-2">
                    <Calendar className="w-6 h-6 text-primary" />
                    Recent Bookings
                  </h2>
                  <Link href="/student/history">
                    <AnimatedButton variant="secondary" size="sm">
                      View All
                    </AnimatedButton>
                  </Link>
                </div>
                {loading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                      <ShimmerSkeleton key={i} className="h-20 w-full" />
                    ))}
                  </div>
                ) : recentBookings.length === 0 ? (
                  <div className="text-center py-8 text-text-secondary">
                    No bookings yet
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentBookings.map((booking, i) => (
                      <motion.div
                        key={booking.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="p-4 rounded-xl glass hover:glass-strong transition-all"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-semibold text-text-primary mb-1">
                              {booking.teachers?.full_name || 'Teacher'}
                            </div>
                            <div className="text-sm text-text-secondary">
                              {booking.subject} • {new Date(booking.created_at).toLocaleDateString()}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-semibold text-text-primary">
                              ₹{booking.teachers?.price_per_session || booking.teachers?.price_per_minute * 60 || 0}
                            </div>
                            <div className={`text-xs px-2 py-1 rounded-full ${
                              booking.status === 'completed' ? 'bg-secondary/20 text-secondary' :
                              booking.status === 'in_progress' ? 'bg-primary/20 text-primary' :
                              'bg-accent/20 text-accent'
                            }`}>
                              {booking.status}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </GlassCard>
            </FadeIn>
          </div>

          {/* Recent Conversations */}
          <div>
            <FadeIn delay={0.5}>
              <GlassCard className="p-6">
                <h2 className="text-2xl font-bold text-text-primary mb-6 flex items-center gap-2">
                  <MessageSquare className="w-6 h-6 text-primary" />
                  Recent Chats
                </h2>
                <div className="max-h-[600px] overflow-y-auto">
                  <ConversationsList />
                </div>
              </GlassCard>
            </FadeIn>
          </div>
        </div>
      </div>
    </div>
  )
}
