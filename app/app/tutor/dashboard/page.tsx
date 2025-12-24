'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabaseClient'
import { getCurrentUser } from '@/lib/auth'
import { useProfile, useTutorData } from '@/lib/hooks/useSupabaseQuery'
import { GlassCard } from '@/components/ui/GlassCard'
import { AnimatedButton } from '@/components/ui/buttons/AnimatedButton'
import { AnimatedStatsCard } from '@/components/ui/cards/AnimatedCard'
import { ShimmerSkeleton, StatsSkeleton } from '@/components/ui/skeletons/ShimmerSkeleton'
import { FadeIn, SlideIn, StaggerContainer, StaggerItem } from '@/components/animations/MotionProvider'
import { ConversationsList } from '@/components/chat/ConversationsList'
import toast from 'react-hot-toast'
import { 
  DollarSign, 
  Users, 
  Clock, 
  CheckCircle,
  History,
  TrendingUp,
  User,
  Bell,
  Power,
  MessageSquare,
  Calendar
} from 'lucide-react'

/**
 * Teacher Dashboard - Marketplace Version
 * Earnings, availability, incoming requests
 */
export default function TutorDashboard() {
  const router = useRouter()
  const [availability, setAvailability] = useState(false)
  const [incomingBookings, setIncomingBookings] = useState<any[]>([])
  const [recentEarnings, setRecentEarnings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const { data: user, isLoading: userLoading } = useProfile()
  const { data: tutor, isLoading: tutorLoading } = useTutorData(user?.id)

  useEffect(() => {
    if (user?.id && tutor?.id) {
      loadDashboardData()
      subscribeToUpdates()
    }
  }, [user?.id, tutor?.id])

  const loadDashboardData = async () => {
    if (!tutor?.id) return
    setLoading(true)
    try {
      setAvailability(tutor.availability_status || false)

      // Load incoming bookings
      const { data: bookings } = await supabase
        .from('bookings')
        .select('*, profiles:student_id(*)')
        .eq('teacher_id', tutor.id)
        .in('status', ['pending', 'confirmed'])
        .order('created_at', { ascending: false })
        .limit(5)

      setIncomingBookings(bookings || [])

      // Load recent earnings
      const { data: payments } = await supabase
        .from('payments')
        .select('*, bookings(*, profiles:student_id(*))')
        .eq('teacher_id', tutor.id)
        .eq('payment_status', 'completed')
        .order('created_at', { ascending: false })
        .limit(5)

      setRecentEarnings(payments || [])
    } catch (error: any) {
      console.error('Error loading dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const subscribeToUpdates = () => {
    if (!tutor?.id) return

    const channel = supabase
      .channel('tutor-dashboard')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings',
          filter: `teacher_id=eq.${tutor.id}`,
        },
        () => loadDashboardData()
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }

  const toggleAvailability = async () => {
    if (!tutor?.id) return

    try {
      const newStatus = !availability
      const { error } = await supabase
        .from('teachers')
        .update({
          availability_status: newStatus,
          is_online: newStatus,
          last_seen: new Date().toISOString(),
        })
        .eq('id', tutor.id)

      if (error) throw error

      setAvailability(newStatus)
      toast.success(newStatus ? 'You are now available' : 'You are now offline')
    } catch (error: any) {
      console.error('Error updating availability:', error)
      toast.error('Failed to update availability')
    }
  }

  const handleBookingAction = async (bookingId: string, action: 'accept' | 'reject') => {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({
          status: action === 'accept' ? 'confirmed' : 'cancelled',
        })
        .eq('id', bookingId)

      if (error) throw error

      toast.success(`Booking ${action === 'accept' ? 'accepted' : 'rejected'}`)
      loadDashboardData()
    } catch (error: any) {
      console.error('Error updating booking:', error)
      toast.error(`Failed to ${action} booking`)
    }
  }

  // Loading state
  if (userLoading || tutorLoading) {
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

  // Auth check
  if (!user) {
    router.push('/login')
    return null
  }

  if (user.role !== 'tutor') {
    router.push('/')
    return null
  }

  const totalEarnings = recentEarnings.reduce((sum, payment) => sum + (payment.teacher_earnings || 0), 0)

  return (
    <div className="min-h-screen py-8 px-4 bg-background">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <SlideIn direction="down">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-text-primary mb-2">
                Welcome back, {user?.name?.split(' ')[0] || 'Teacher'} 👋
              </h1>
              <p className="text-text-secondary">
                Manage your sessions and earnings
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleAvailability}
              className={`px-6 py-3 rounded-xl font-semibold transition-all flex items-center gap-2 ${
                availability
                  ? 'bg-gradient-secondary text-white'
                  : 'glass text-text-primary'
              }`}
            >
              <Power className={`w-5 h-5 ${availability ? 'text-white' : 'text-text-secondary'}`} />
              {availability ? 'Online' : 'Offline'}
            </motion.button>
          </div>
        </SlideIn>

        {/* Quick Actions */}
        <FadeIn delay={0.1}>
          <div className="flex gap-4 mb-8 flex-wrap">
            <Link href="/tutor/earnings">
              <AnimatedButton variant="secondary" size="sm" icon={<DollarSign className="w-4 h-4" />}>
                Earnings
              </AnimatedButton>
            </Link>
            <Link href="/tutor/history">
              <AnimatedButton variant="secondary" size="sm" icon={<History className="w-4 h-4" />}>
                History
              </AnimatedButton>
            </Link>
            <Link href="/messages">
              <AnimatedButton variant="secondary" size="sm" icon={<MessageSquare className="w-4 h-4" />}>
                Messages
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
              title="Total Earnings"
              value={`₹${tutor?.total_earnings || 0}`}
              icon={DollarSign}
              delay={0.2}
            />
          </StaggerItem>
          <StaggerItem>
            <AnimatedStatsCard
              title="Total Sessions"
              value={tutor?.total_sessions || 0}
              icon={Clock}
              delay={0.3}
            />
          </StaggerItem>
          <StaggerItem>
            <AnimatedStatsCard
              title="Average Rating"
              value={tutor?.average_rating?.toFixed(1) || '0.0'}
              icon={Star}
              delay={0.4}
            />
          </StaggerItem>
          <StaggerItem>
            <AnimatedStatsCard
              title="Pending Requests"
              value={incomingBookings.filter(b => b.status === 'pending').length}
              icon={Bell}
              delay={0.5}
            />
          </StaggerItem>
        </StaggerContainer>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Incoming Bookings */}
          <div className="lg:col-span-2">
            <FadeIn delay={0.3}>
              <GlassCard className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-text-primary flex items-center gap-2">
                    <Calendar className="w-6 h-6 text-primary" />
                    Incoming Bookings
                  </h2>
                </div>
                {loading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                      <ShimmerSkeleton key={i} className="h-24 w-full" />
                    ))}
                  </div>
                ) : incomingBookings.length === 0 ? (
                  <div className="text-center py-12 text-text-secondary">
                    No incoming bookings
                  </div>
                ) : (
                  <div className="space-y-4">
                    {incomingBookings.map((booking, i) => (
                      <motion.div
                        key={booking.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="p-4 rounded-xl glass hover:glass-strong transition-all"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <div className="font-semibold text-text-primary mb-1">
                              {booking.profiles?.name || 'Student'}
                            </div>
                            <div className="text-sm text-text-secondary">
                              {booking.subject} • {booking.booking_type === 'instant' ? 'Instant' : new Date(booking.scheduled_at).toLocaleString()}
                            </div>
                            {booking.notes && (
                              <div className="text-sm text-text-secondary mt-2">
                                {booking.notes}
                              </div>
                            )}
                          </div>
                          <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            booking.status === 'confirmed' ? 'bg-secondary/20 text-secondary' :
                            booking.status === 'pending' ? 'bg-accent/20 text-accent' :
                            'bg-gray-200 text-text-secondary'
                          }`}>
                            {booking.status}
                          </div>
                        </div>
                        {booking.status === 'pending' && (
                          <div className="flex gap-2 mt-3">
                            <AnimatedButton
                              variant="primary"
                              size="sm"
                              onClick={() => handleBookingAction(booking.id, 'accept')}
                            >
                              Accept
                            </AnimatedButton>
                            <AnimatedButton
                              variant="secondary"
                              size="sm"
                              onClick={() => handleBookingAction(booking.id, 'reject')}
                            >
                              Reject
                            </AnimatedButton>
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                )}
              </GlassCard>
            </FadeIn>

            {/* Recent Earnings */}
            <FadeIn delay={0.4}>
              <GlassCard className="p-6 mt-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-text-primary flex items-center gap-2">
                    <DollarSign className="w-6 h-6 text-primary" />
                    Recent Earnings
                  </h2>
                  <Link href="/tutor/earnings">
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
                ) : recentEarnings.length === 0 ? (
                  <div className="text-center py-8 text-text-secondary">
                    No earnings yet
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentEarnings.map((payment, i) => (
                      <motion.div
                        key={payment.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="p-4 rounded-xl glass hover:glass-strong transition-all"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-semibold text-text-primary mb-1">
                              {payment.bookings?.profiles?.name || 'Student'}
                            </div>
                            <div className="text-sm text-text-secondary">
                              {new Date(payment.created_at).toLocaleDateString()}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-secondary text-lg">
                              +₹{payment.teacher_earnings}
                            </div>
                            <div className="text-xs text-text-secondary">
                              Platform fee: ₹{payment.platform_fee}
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

function Star(props: any) {
  return <svg {...props} viewBox="0 0 24 24" fill="currentColor" stroke="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
}
