'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Calendar, Clock, DollarSign, CheckCircle, X } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { AnimatedButton } from '@/components/ui/buttons/AnimatedButton'
import { PremiumInput } from '@/components/ui/PremiumInput'
import { FadeIn, SlideIn } from '@/components/animations/MotionProvider'
import { ShimmerSkeleton } from '@/components/ui/skeletons/ShimmerSkeleton'
import { supabase } from '@/lib/supabaseClient'
import { getCurrentUser } from '@/lib/auth'
import toast from 'react-hot-toast'

/**
 * Booking Page
 * Book instant or scheduled session with teacher
 */
export default function BookingPage() {
  const params = useParams()
  const router = useRouter()
  const teacherId = params.id as string

  const [teacher, setTeacher] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [bookingType, setBookingType] = useState<'instant' | 'scheduled'>('instant')
  const [scheduledDate, setScheduledDate] = useState('')
  const [scheduledTime, setScheduledTime] = useState('')
  const [subject, setSubject] = useState('')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    loadTeacher()
    loadUser()
  }, [teacherId])

  const loadUser = async () => {
    const { user } = await getCurrentUser()
    if (!user) {
      router.push('/login')
      return
    }
    setUser(user)
  }

  const loadTeacher = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('teachers')
        .select('*, profiles:user_id(*)')
        .eq('id', teacherId)
        .single()

      if (error) throw error
      setTeacher(data)
    } catch (error: any) {
      console.error('Error loading teacher:', error)
      toast.error('Failed to load teacher')
      router.push('/teachers')
    } finally {
      setLoading(false)
    }
  }

  const handleBooking = async () => {
    if (!user || !teacher) return

    if (bookingType === 'scheduled' && (!scheduledDate || !scheduledTime)) {
      toast.error('Please select date and time')
      return
    }

    if (!subject.trim()) {
      toast.error('Please enter subject')
      return
    }

    setSubmitting(true)
    try {
      // Create booking
      const scheduledAt = bookingType === 'scheduled'
        ? new Date(`${scheduledDate}T${scheduledTime}`).toISOString()
        : null

      const { data: booking, error: bookingError } = await supabase
        .from('bookings')
        .insert({
          student_id: user.id,
          teacher_id: teacherId,
          booking_type: bookingType,
          scheduled_at: scheduledAt,
          subject: subject.trim(),
          notes: notes.trim() || null,
          status: bookingType === 'instant' ? 'pending' : 'pending',
        })
        .select()
        .single()

      if (bookingError) throw bookingError

      toast.success('Booking created! Redirecting to payment...')
      
      // Redirect to payment
      router.push(`/payment/${booking.id}`)
    } catch (error: any) {
      console.error('Error creating booking:', error)
      toast.error(error.message || 'Failed to create booking')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen py-8 px-4">
        <div className="container mx-auto max-w-2xl">
          <ShimmerSkeleton className="h-96 w-full" />
        </div>
      </div>
    )
  }

  if (!teacher) {
    return null
  }

  const price = teacher.price_per_session || (teacher.price_per_minute * 60)

  return (
    <div className="min-h-screen py-8 px-4 bg-background">
      <div className="container mx-auto max-w-2xl">
        <FadeIn>
          <GlassCard className="p-8">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-text-primary mb-2">
                Book Session with {teacher.full_name}
              </h1>
              <p className="text-text-secondary">
                Choose instant or scheduled session
              </p>
            </div>

            {/* Booking Type */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-text-secondary mb-3">
                Session Type
              </label>
              <div className="grid grid-cols-2 gap-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setBookingType('instant')}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    bookingType === 'instant'
                      ? 'border-primary bg-primary/10'
                      : 'border-gray-200 glass'
                  }`}
                >
                  <Clock className="w-6 h-6 text-primary mx-auto mb-2" />
                  <div className="font-semibold text-text-primary">Instant</div>
                  <div className="text-xs text-text-secondary">Start immediately</div>
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setBookingType('scheduled')}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    bookingType === 'scheduled'
                      ? 'border-primary bg-primary/10'
                      : 'border-gray-200 glass'
                  }`}
                >
                  <Calendar className="w-6 h-6 text-primary mx-auto mb-2" />
                  <div className="font-semibold text-text-primary">Scheduled</div>
                  <div className="text-xs text-text-secondary">Book for later</div>
                </motion.button>
              </div>
            </div>

            {/* Scheduled Date/Time */}
            {bookingType === 'scheduled' && (
              <SlideIn>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Date
                    </label>
                    <input
                      type="date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-2 rounded-xl glass border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary text-text-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Time
                    </label>
                    <input
                      type="time"
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                      className="w-full px-4 py-2 rounded-xl glass border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary text-text-primary"
                    />
                  </div>
                </div>
              </SlideIn>
            )}

            {/* Subject */}
            <div className="mb-6">
              <PremiumInput
                label="Subject"
                placeholder="e.g., Mathematics, Physics"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />
            </div>

            {/* Notes */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Additional Notes (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any specific topics or questions you want to cover..."
                rows={4}
                className="w-full px-4 py-3 rounded-xl glass border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary text-text-primary resize-none"
              />
            </div>

            {/* Pricing Summary */}
            <div className="mb-6 p-4 rounded-xl bg-primary/5 border border-primary/20">
              <div className="flex items-center justify-between mb-2">
                <span className="text-text-secondary">Session Price</span>
                <span className="text-2xl font-bold text-text-primary">
                  ₹{price}
                </span>
              </div>
              <div className="text-xs text-text-secondary">
                {teacher.price_per_session ? 'Per session' : 'Per hour (60 min)'}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4">
              <AnimatedButton
                variant="secondary"
                onClick={() => router.back()}
                icon={<X className="w-5 h-5" />}
              >
                Cancel
              </AnimatedButton>
              <AnimatedButton
                variant="primary"
                onClick={handleBooking}
                loading={submitting}
                disabled={submitting}
                icon={<CheckCircle className="w-5 h-5" />}
                className="flex-1"
              >
                {bookingType === 'instant' ? 'Book Now' : 'Schedule Session'}
              </AnimatedButton>
            </div>
          </GlassCard>
        </FadeIn>
      </div>
    </div>
  )
}

