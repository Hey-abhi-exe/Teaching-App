'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Star } from 'lucide-react'
import { TeacherCard } from '@/components/marketplace/TeacherCard'
import { GlassCard } from '@/components/ui/GlassCard'
import { ShimmerSkeleton } from '@/components/ui/skeletons/ShimmerSkeleton'
import { FadeIn, StaggerContainer } from '@/components/animations/MotionProvider'
import { supabase } from '@/lib/supabaseClient'
import Link from 'next/link'
import { AnimatedButton } from '../ui/buttons/AnimatedButton'

/**
 * Featured Teachers Section
 * Shows top-rated teachers in a slider
 */
export function FeaturedTeachers() {
  const [teachers, setTeachers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    loadFeaturedTeachers()
  }, [])

  const loadFeaturedTeachers = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('teachers')
        .select('*, profiles:user_id(*)')
        .eq('status', 'approved')
        .eq('availability_status', true)
        .order('average_rating', { ascending: false })
        .order('total_reviews', { ascending: false })
        .limit(6)

      if (error) throw error
      setTeachers(data || [])
    } catch (error: any) {
      console.error('Error loading featured teachers:', error)
    } finally {
      setLoading(false)
    }
  }

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % Math.max(1, teachers.length - 2))
  }

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + Math.max(1, teachers.length - 2)) % Math.max(1, teachers.length - 2))
  }

  if (loading) {
    return (
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-7xl">
          <FadeIn>
            <h2 className="text-4xl font-bold text-center text-text-primary mb-4">
              Featured Teachers
            </h2>
            <p className="text-center text-text-secondary mb-12">
              Top-rated teachers ready to help you
            </p>
          </FadeIn>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <ShimmerSkeleton key={i} className="h-96" />
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (teachers.length === 0) {
    return null
  }

  const visibleTeachers = teachers.slice(currentIndex, currentIndex + 3)

  return (
    <section className="py-20 px-4 bg-gradient-to-b from-background to-background/50">
      <div className="container mx-auto max-w-7xl">
        <FadeIn>
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-text-primary mb-4">
              Featured Teachers
            </h2>
            <p className="text-text-secondary text-lg">
              Top-rated teachers ready to help you learn
            </p>
          </div>
        </FadeIn>

        <div className="relative">
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {visibleTeachers.map((teacher, i) => (
              <motion.div
                key={teacher.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <TeacherCard teacher={teacher} delay={i * 0.1} />
              </motion.div>
            ))}
          </StaggerContainer>

          {teachers.length > 3 && (
            <>
              <button
                onClick={prevSlide}
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 w-12 h-12 rounded-full glass flex items-center justify-center hover:glass-strong transition-all"
              >
                <ChevronLeft className="w-6 h-6 text-text-primary" />
              </button>
              <button
                onClick={nextSlide}
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 w-12 h-12 rounded-full glass flex items-center justify-center hover:glass-strong transition-all"
              >
                <ChevronRight className="w-6 h-6 text-text-primary" />
              </button>
            </>
          )}
        </div>

        <FadeIn delay={0.3}>
          <div className="text-center mt-12">
            <Link href="/teachers">
              <AnimatedButton variant="primary" size="lg">
                Browse All Teachers
              </AnimatedButton>
            </Link>
          </div>
        </FadeIn>
      </div>
    </section>
  )
}

