'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Star, Send } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { AnimatedButton } from '@/components/ui/buttons/AnimatedButton'
import { PremiumInput } from '@/components/ui/PremiumInput'
import { FadeIn, SlideIn } from '@/components/animations/MotionProvider'
import { ShimmerSkeleton } from '@/components/ui/skeletons/ShimmerSkeleton'
import { supabase } from '@/lib/supabaseClient'
import { getCurrentUser } from '@/lib/auth'
import toast from 'react-hot-toast'

/**
 * Review Page
 * Submit review after session completion
 */
export default function ReviewPage() {
  const params = useParams()
  const router = useRouter()
  const bookingId = params.bookingId as string

  const [booking, setBooking] = useState<any>(null)
  const [teacher, setTeacher] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [rating, setRating] = useState(0)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [comment, setComment] = useState('')
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    loadData()
  }, [bookingId])

  const loadData = async () => {
    setLoading(true)
    try {
      const { user: currentUser } = await getCurrentUser()
      if (!currentUser) {
        router.push('/login')
        return
      }
      setUser(currentUser)

      // Load booking
      const { data: bookingData, error: bookingError } = await supabase
        .from('bookings')
        .select('*, teachers(*, profiles:user_id(*))')
        .eq('id', bookingId)
        .single()

      if (bookingError) throw bookingError
      setBooking(bookingData)
      setTeacher(bookingData.teachers)

      // Check if already reviewed
      const { data: existingReview } = await supabase
        .from('reviews')
        .select('*')
        .eq('booking_id', bookingId)
        .single()

      if (existingReview) {
        setRating(existingReview.rating)
        setComment(existingReview.comment || '')
      }
    } catch (error: any) {
      console.error('Error loading review data:', error)
      toast.error('Failed to load booking')
      router.push('/student/history')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error('Please select a rating')
      return
    }

    setSubmitting(true)
    try {
      const { error } = await supabase
        .from('reviews')
        .upsert({
          booking_id: bookingId,
          student_id: user.id,
          teacher_id: teacher.id,
          rating,
          comment: comment.trim() || null,
        })

      if (error) throw error

      toast.success('Review submitted!')
      router.push('/student/history')
    } catch (error: any) {
      console.error('Error submitting review:', error)
      toast.error(error.message || 'Failed to submit review')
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

  if (!booking || !teacher) {
    return null
  }

  return (
    <div className="min-h-screen py-8 px-4 bg-background">
      <div className="container mx-auto max-w-2xl">
        <FadeIn>
          <GlassCard className="p-8">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-text-primary mb-2">
                Rate Your Session
              </h1>
              <p className="text-text-secondary">
                How was your session with {teacher.full_name}?
              </p>
            </div>

            {/* Teacher Info */}
            <div className="flex items-center gap-4 mb-8 p-4 rounded-xl bg-primary/5">
              <div className="w-16 h-16 rounded-xl bg-gradient-primary flex items-center justify-center overflow-hidden">
                {teacher.profile_picture ? (
                  <img src={teacher.profile_picture} alt={teacher.full_name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-white font-bold text-xl">
                    {teacher.full_name.charAt(0)}
                  </span>
                )}
              </div>
              <div>
                <div className="font-semibold text-text-primary">{teacher.full_name}</div>
                <div className="text-sm text-text-secondary">{booking.subject}</div>
              </div>
            </div>

            {/* Rating */}
            <div className="mb-8">
              <label className="block text-sm font-medium text-text-secondary mb-4">
                Rating
              </label>
              <div className="flex items-center gap-2 justify-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <motion.button
                    key={star}
                    whileHover={{ scale: 1.2 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoveredRating(star)}
                    onMouseLeave={() => setHoveredRating(0)}
                    className="p-2"
                  >
                    <Star
                      className={`w-8 h-8 transition-colors ${
                        star <= (hoveredRating || rating)
                          ? 'fill-accent text-accent'
                          : 'text-gray-300'
                      }`}
                    />
                  </motion.button>
                ))}
              </div>
              {rating > 0 && (
                <p className="text-center text-sm text-text-secondary mt-2">
                  {rating === 5 ? 'Excellent!' :
                   rating === 4 ? 'Great!' :
                   rating === 3 ? 'Good' :
                   rating === 2 ? 'Fair' : 'Poor'}
                </p>
              )}
            </div>

            {/* Comment */}
            <div className="mb-8">
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Your Review (Optional)
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience..."
                rows={6}
                className="w-full px-4 py-3 rounded-xl glass border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary text-text-primary resize-none"
              />
            </div>

            {/* Submit */}
            <AnimatedButton
              variant="primary"
              size="lg"
              onClick={handleSubmit}
              loading={submitting}
              disabled={rating === 0 || submitting}
              icon={<Send className="w-5 h-5" />}
              className="w-full"
            >
              Submit Review
            </AnimatedButton>
          </GlassCard>
        </FadeIn>
      </div>
    </div>
  )
}

