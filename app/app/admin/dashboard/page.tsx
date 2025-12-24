'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabaseClient'
import { getCurrentUser } from '@/lib/auth'
import { GlassCard } from '@/components/ui/GlassCard'
import { AnimatedStatsCard } from '@/components/ui/cards/AnimatedCard'
import { AnimatedButton } from '@/components/ui/buttons/AnimatedButton'
import { ShimmerSkeleton, StatsSkeleton } from '@/components/ui/skeletons/ShimmerSkeleton'
import { FadeIn, SlideIn, StaggerContainer, StaggerItem } from '@/components/animations/MotionProvider'
import toast from 'react-hot-toast'
import { 
  Users, 
  GraduationCap, 
  DollarSign, 
  TrendingUp,
  Clock,
  CheckCircle,
  X,
  AlertCircle,
  BarChart3,
  Shield,
  Star
} from 'lucide-react'

/**
 * Admin Dashboard
 * Teacher approval, analytics, user management
 */
export default function AdminDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [pendingTeachers, setPendingTeachers] = useState<any[]>([])
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTutors: 0,
    totalSessions: 0,
    totalEarnings: 0,
    pendingTutors: 0,
    activeSessions: 0
  })

  useEffect(() => {
    checkAdmin()
    loadStats()
    loadPendingTeachers()
  }, [])

  const checkAdmin = async () => {
    try {
      const { user: authUser } = await getCurrentUser()
      if (!authUser) {
        router.push('/login')
        return
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .single()

      if (profile?.role !== 'admin') {
        router.push('/')
        return
      }

      setUser(profile)
    } catch (error: any) {
      console.error('Error checking admin:', error)
      router.push('/')
    }
  }

  const loadStats = async () => {
    try {
      // Total students
      const { count: studentsCount } = await supabase
        .from('students')
        .select('*', { count: 'exact', head: true })

      // Total tutors
      const { count: tutorsCount } = await supabase
        .from('teachers')
        .select('*', { count: 'exact', head: true })

      // Pending tutors
      const { count: pendingCount } = await supabase
        .from('teachers')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending')

      // Total sessions
      const { count: sessionsCount } = await supabase
        .from('bookings')
        .select('*', { count: 'exact', head: true })

      // Total platform earnings
      const { data: payments } = await supabase
        .from('payments')
        .select('platform_fee')
        .eq('payment_status', 'completed')

      const totalEarnings = payments?.reduce((sum, p) => sum + (p.platform_fee || 0), 0) || 0

      // Active sessions
      const { count: activeCount } = await supabase
        .from('bookings')
        .select('*', { count: 'exact', head: true })
        .in('status', ['confirmed', 'in_progress'])

      setStats({
        totalStudents: studentsCount || 0,
        totalTutors: tutorsCount || 0,
        totalSessions: sessionsCount || 0,
        totalEarnings,
        pendingTutors: pendingCount || 0,
        activeSessions: activeCount || 0,
      })
    } catch (error: any) {
      console.error('Error loading stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadPendingTeachers = async () => {
    try {
      const { data, error } = await supabase
        .from('teachers')
        .select('*, profiles:user_id(*)')
        .eq('status', 'pending')
        .order('created_at', { ascending: false })

      if (error) throw error
      setPendingTeachers(data || [])
    } catch (error: any) {
      console.error('Error loading pending teachers:', error)
    }
  }

  const handleTeacherAction = async (teacherId: string, action: 'approve' | 'reject') => {
    try {
      const { error } = await supabase
        .from('teachers')
        .update({
          status: action === 'approve' ? 'approved' : 'rejected',
        })
        .eq('id', teacherId)

      if (error) throw error

      toast.success(`Teacher ${action === 'approve' ? 'approved' : 'rejected'}`)
      loadPendingTeachers()
      loadStats()
    } catch (error: any) {
      console.error('Error updating teacher:', error)
      toast.error(`Failed to ${action} teacher`)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen py-8 px-4">
        <div className="container mx-auto max-w-7xl">
          <StatsSkeleton />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8 px-4 bg-background">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <SlideIn direction="down">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-text-primary mb-2">
              Admin Dashboard
            </h1>
            <p className="text-text-secondary">
              Manage platform, approve teachers, and view analytics
            </p>
          </div>
        </SlideIn>

        {/* Stats */}
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6 mb-8">
          <StaggerItem>
            <AnimatedStatsCard
              title="Students"
              value={stats.totalStudents}
              icon={Users}
              delay={0.1}
            />
          </StaggerItem>
          <StaggerItem>
            <AnimatedStatsCard
              title="Teachers"
              value={stats.totalTutors}
              icon={GraduationCap}
              delay={0.2}
            />
          </StaggerItem>
          <StaggerItem>
            <AnimatedStatsCard
              title="Sessions"
              value={stats.totalSessions}
              icon={Clock}
              delay={0.3}
            />
          </StaggerItem>
          <StaggerItem>
            <AnimatedStatsCard
              title="Earnings"
              value={`₹${stats.totalEarnings.toFixed(0)}`}
              icon={DollarSign}
              delay={0.4}
            />
          </StaggerItem>
          <StaggerItem>
            <AnimatedStatsCard
              title="Pending"
              value={stats.pendingTutors}
              icon={AlertCircle}
              delay={0.5}
            />
          </StaggerItem>
          <StaggerItem>
            <AnimatedStatsCard
              title="Active"
              value={stats.activeSessions}
              icon={TrendingUp}
              delay={0.6}
            />
          </StaggerItem>
        </StaggerContainer>

        {/* Pending Teachers */}
        <FadeIn delay={0.3}>
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-text-primary flex items-center gap-2">
                <Shield className="w-6 h-6 text-primary" />
                Pending Teacher Approvals
              </h2>
              <AnimatedButton
                variant="secondary"
                size="sm"
                onClick={loadPendingTeachers}
              >
                Refresh
              </AnimatedButton>
            </div>

            {pendingTeachers.length === 0 ? (
              <div className="text-center py-12 text-text-secondary">
                No pending approvals
              </div>
            ) : (
              <div className="space-y-4">
                {pendingTeachers.map((teacher, i) => (
                  <motion.div
                    key={teacher.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="p-6 rounded-xl glass hover:glass-strong transition-all"
                  >
                    <div className="flex items-start gap-6">
                      <div className="w-20 h-20 rounded-xl bg-gradient-primary flex items-center justify-center overflow-hidden flex-shrink-0">
                        {teacher.profile_picture ? (
                          <img
                            src={teacher.profile_picture}
                            alt={teacher.full_name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-white font-bold text-2xl">
                            {teacher.full_name.charAt(0)}
                          </span>
                        )}
                      </div>

                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="text-xl font-bold text-text-primary mb-1">
                              {teacher.full_name}
                            </h3>
                            <div className="flex items-center gap-4 text-sm text-text-secondary mb-2">
                              <span>{teacher.experience_years} years experience</span>
                              <span>•</span>
                              <span>{teacher.subjects?.join(', ')}</span>
                            </div>
                            {teacher.qualifications && (
                              <div className="flex flex-wrap gap-2 mb-2">
                                {teacher.qualifications.map((qual: string, idx: number) => (
                                  <span
                                    key={idx}
                                    className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium"
                                  >
                                    {qual}
                                  </span>
                                ))}
                              </div>
                            )}
                            {teacher.teaching_style && (
                              <p className="text-sm text-text-secondary mt-2 line-clamp-2">
                                {teacher.teaching_style}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-4 mb-4">
                          <div>
                            <span className="text-sm text-text-secondary">Price: </span>
                            <span className="font-semibold text-text-primary">
                              {teacher.price_per_session
                                ? `₹${teacher.price_per_session}/session`
                                : `₹${teacher.price_per_minute}/minute`}
                            </span>
                          </div>
                          <div>
                            <span className="text-sm text-text-secondary">Languages: </span>
                            <span className="font-semibold text-text-primary">
                              {teacher.languages?.join(', ')}
                            </span>
                          </div>
                        </div>

                        <div className="flex gap-3">
                          <AnimatedButton
                            variant="primary"
                            size="sm"
                            onClick={() => handleTeacherAction(teacher.id, 'approve')}
                            icon={<CheckCircle className="w-4 h-4" />}
                          >
                            Approve
                          </AnimatedButton>
                          <AnimatedButton
                            variant="secondary"
                            size="sm"
                            onClick={() => handleTeacherAction(teacher.id, 'reject')}
                            icon={<X className="w-4 h-4" />}
                          >
                            Reject
                          </AnimatedButton>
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
    </div>
  )
}
