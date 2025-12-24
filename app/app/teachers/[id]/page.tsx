'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Star, Clock, MessageCircle, Video, Phone, BookOpen, Award, Languages, DollarSign, CheckCircle } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { AnimatedButton } from '@/components/ui/buttons/AnimatedButton'
import { FadeIn, SlideIn, StaggerContainer, StaggerItem } from '@/components/animations/MotionProvider'
import { ShimmerSkeleton, CardSkeleton } from '@/components/ui/skeletons/ShimmerSkeleton'
import { supabase } from '@/lib/supabaseClient'
import { getCurrentUser } from '@/lib/auth'
import toast from 'react-hot-toast'
import Link from 'next/link'

/**
 * Teacher Profile Page
 * Detailed view of a teacher with reviews and booking options
 */
export default function TeacherProfilePage() {
  const params = useParams()
  const router = useRouter()
  const teacherId = params.id as string
  
  const [teacher, setTeacher] = useState<any>(null)
  const [reviews, setReviews] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    loadTeacher()
    loadUser()
  }, [teacherId])

  const loadUser = async () => {
    const { user } = await getCurrentUser()
    setUser(user)
  }

  const loadTeacher = async () => {
    setLoading(true)
    try {
      // Load teacher
      const { data: teacherData, error: teacherError } = await supabase
        .from('teachers')
        .select('*, profiles:user_id(*)')
        .eq('id', teacherId)
        .single()

      if (teacherError) throw teacherError
      setTeacher(teacherData)

      // Load reviews
      const { data: reviewsData, error: reviewsError } = await supabase
        .from('reviews')
        .select('*, profiles:student_id(*)')
        .eq('teacher_id', teacherId)
        .order('created_at', { ascending: false })
        .limit(10)

      if (reviewsError) throw reviewsError
      setReviews(reviewsData || [])
    } catch (error: any) {
      console.error('Error loading teacher:', error)
      toast.error('Failed to load teacher profile')
    } finally {
      setLoading(false)
    }
  }

  const handleChat = async () => {
    if (!user) {
      toast.error('Please login to chat')
      router.push('/login')
      return
    }

    // Create or get conversation
    try {
      const { data: conversation, error } = await supabase
        .from('conversations')
        .select('id')
        .or(`student_id.eq.${user.id},teacher_id.eq.${user.id}`)
        .eq('teacher_id', teacher.user_id)
        .single()

      if (error && error.code !== 'PGRST116') throw error

      const conversationId = conversation?.id || (await supabase
        .from('conversations')
        .insert({
          student_id: user.id,
          teacher_id: teacher.user_id,
        })
        .select('id')
        .single()).data?.id

      router.push(`/chat/${conversationId}`)
    } catch (error: any) {
      console.error('Error creating conversation:', error)
      toast.error('Failed to start chat')
    }
  }

  const handleBook = () => {
    if (!user) {
      toast.error('Please login to book a session')
      router.push('/login')
      return
    }
    router.push(`/book/${teacherId}`)
  }

  if (loading) {
    return (
      <div className="min-h-screen py-8 px-4">
        <div className="container mx-auto max-w-6xl">
          <CardSkeleton />
        </div>
      </div>
    )
  }

  if (!teacher) {
    return (
      <div className="min-h-screen py-8 px-4">
        <div className="container mx-auto max-w-6xl">
          <GlassCard className="p-12 text-center">
            <p className="text-text-secondary text-lg">Teacher not found</p>
          </GlassCard>
        </div>
      </div>
    )
  }

  const statusColor = teacher.is_online 
    ? 'bg-secondary' 
    : teacher.availability_status 
    ? 'bg-accent' 
    : 'bg-gray-400'

  const statusText = teacher.is_online 
    ? 'Online' 
    : teacher.availability_status 
    ? 'Available' 
    : 'Offline'

  return (
    <div className="min-h-screen py-8 px-4 bg-background">
      <div className="container mx-auto max-w-6xl">
        {/* Header Section */}
        <FadeIn>
          <GlassCard className="p-8 mb-8">
            <div className="flex flex-col md:flex-row gap-8">
              {/* Avatar */}
              <div className="relative">
                <div className="w-32 h-32 rounded-3xl bg-gradient-primary flex items-center justify-center overflow-hidden">
                  {teacher.profile_picture ? (
                    <img 
                      src={teacher.profile_picture} 
                      alt={teacher.full_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-4xl font-bold text-white">
                      {teacher.full_name.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className={`absolute -bottom-2 -right-2 w-6 h-6 rounded-full border-4 border-white ${statusColor}`} />
              </div>

              {/* Info */}
              <div className="flex-1">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-4xl font-bold text-text-primary mb-2">
                      {teacher.full_name}
                    </h1>
                    <div className="flex items-center gap-4 mb-4">
                      <div className="flex items-center gap-1">
                        <Star className="w-5 h-5 fill-accent text-accent" />
                        <span className="text-lg font-semibold text-text-primary">
                          {teacher.average_rating.toFixed(1)}
                        </span>
                        <span className="text-text-secondary">
                          ({teacher.total_reviews} reviews)
                        </span>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColor} text-white`}>
                        {statusText}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div>
                    <div className="text-2xl font-bold text-text-primary">{teacher.experience_years}+</div>
                    <div className="text-sm text-text-secondary">Years Experience</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-text-primary">{teacher.total_sessions}</div>
                    <div className="text-sm text-text-secondary">Sessions</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-text-primary">{teacher.subjects?.length || 0}</div>
                    <div className="text-sm text-text-secondary">Subjects</div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <AnimatedButton variant="primary" size="lg" onClick={handleBook}>
                    <BookOpen className="w-5 h-5 mr-2" />
                    Book Session
                  </AnimatedButton>
                  {teacher.is_online && (
                    <>
                      <AnimatedButton variant="secondary" size="lg" onClick={handleChat}>
                        <MessageCircle className="w-5 h-5 mr-2" />
                        Chat
                      </AnimatedButton>
                      <AnimatedButton variant="secondary" size="lg">
                        <Phone className="w-5 h-5 mr-2" />
                        Call
                      </AnimatedButton>
                    </>
                  )}
                </div>
              </div>
            </div>
          </GlassCard>
        </FadeIn>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* About */}
            <FadeIn delay={0.1}>
              <GlassCard className="p-6">
                <h2 className="text-2xl font-bold text-text-primary mb-4">About</h2>
                <p className="text-text-secondary leading-relaxed">
                  {teacher.bio || 'No bio available'}
                </p>
              </GlassCard>
            </FadeIn>

            {/* Teaching Style */}
            {teacher.teaching_style && (
              <FadeIn delay={0.2}>
                <GlassCard className="p-6">
                  <h2 className="text-2xl font-bold text-text-primary mb-4">Teaching Style</h2>
                  <p className="text-text-secondary leading-relaxed">
                    {teacher.teaching_style}
                  </p>
                </GlassCard>
              </FadeIn>
            )}

            {/* Qualifications */}
            {teacher.qualifications && teacher.qualifications.length > 0 && (
              <FadeIn delay={0.3}>
                <GlassCard className="p-6">
                  <h2 className="text-2xl font-bold text-text-primary mb-4 flex items-center gap-2">
                    <Award className="w-6 h-6 text-primary" />
                    Qualifications
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {teacher.qualifications.map((qual: string, i: number) => (
                      <span
                        key={i}
                        className="px-4 py-2 rounded-xl bg-primary/10 text-primary font-medium"
                      >
                        {qual}
                      </span>
                    ))}
                  </div>
                </GlassCard>
              </FadeIn>
            )}

            {/* Reviews */}
            <FadeIn delay={0.4}>
              <GlassCard className="p-6">
                <h2 className="text-2xl font-bold text-text-primary mb-6">
                  Reviews ({teacher.total_reviews})
                </h2>
                {reviews.length === 0 ? (
                  <p className="text-text-secondary">No reviews yet</p>
                ) : (
                  <div className="space-y-4">
                    {reviews.map((review, i) => (
                      <motion.div
                        key={review.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="pb-4 border-b border-gray-200 last:border-0"
                      >
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center">
                            <span className="text-white font-bold">
                              {review.profiles?.name?.charAt(0) || 'S'}
                            </span>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <div className="flex items-center gap-1">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`w-4 h-4 ${
                                      i < review.rating
                                        ? 'fill-accent text-accent'
                                        : 'text-gray-300'
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="text-sm text-text-secondary">
                                {review.profiles?.name || 'Anonymous'}
                              </span>
                            </div>
                            {review.comment && (
                              <p className="text-text-secondary">{review.comment}</p>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </GlassCard>
            </FadeIn>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Pricing */}
            <FadeIn delay={0.2}>
              <GlassCard className="p-6">
                <h3 className="text-xl font-bold text-text-primary mb-4 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-primary" />
                  Pricing
                </h3>
                {teacher.price_per_session ? (
                  <div className="text-3xl font-bold text-text-primary mb-1">
                    ₹{teacher.price_per_session}
                    <span className="text-lg font-normal text-text-secondary">/session</span>
                  </div>
                ) : (
                  <div className="text-3xl font-bold text-text-primary mb-1">
                    ₹{teacher.price_per_minute}
                    <span className="text-lg font-normal text-text-secondary">/minute</span>
                  </div>
                )}
              </GlassCard>
            </FadeIn>

            {/* Subjects */}
            <FadeIn delay={0.3}>
              <GlassCard className="p-6">
                <h3 className="text-xl font-bold text-text-primary mb-4 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary" />
                  Subjects
                </h3>
                <div className="flex flex-wrap gap-2">
                  {teacher.subjects?.map((subject: string, i: number) => (
                    <span
                      key={i}
                      className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium"
                    >
                      {subject}
                    </span>
                  ))}
                </div>
              </GlassCard>
            </FadeIn>

            {/* Languages */}
            <FadeIn delay={0.4}>
              <GlassCard className="p-6">
                <h3 className="text-xl font-bold text-text-primary mb-4 flex items-center gap-2">
                  <Languages className="w-5 h-5 text-primary" />
                  Languages
                </h3>
                <div className="flex flex-wrap gap-2">
                  {teacher.languages?.map((lang: string, i: number) => (
                    <span
                      key={i}
                      className="px-3 py-1 rounded-full bg-secondary/10 text-secondary text-sm font-medium"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              </GlassCard>
            </FadeIn>
          </div>
        </div>
      </div>
    </div>
  )
}

