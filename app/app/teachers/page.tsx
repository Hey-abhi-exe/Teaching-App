'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, Filter, SlidersHorizontal, Star, Clock } from 'lucide-react'
import { TeacherCard } from '@/components/marketplace/TeacherCard'
import { PremiumInput } from '@/components/ui/PremiumInput'
import { AnimatedButton } from '@/components/ui/buttons/AnimatedButton'
import { GlassCard } from '@/components/ui/GlassCard'
import { ShimmerSkeleton, CardSkeleton } from '@/components/ui/skeletons/ShimmerSkeleton'
import { FadeIn, StaggerContainer, StaggerItem } from '@/components/animations/MotionProvider'
import { supabase } from '@/lib/supabaseClient'

/**
 * Teacher Listing Page
 * Browse, filter, and search for teachers
 */
export default function TeachersPage() {
  const [teachers, setTeachers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    search: '',
    subject: '',
    minRating: 0,
    maxPrice: '',
    language: '',
    availability: 'all' as 'all' | 'online' | 'available' | 'offline',
  })
  const [showFilters, setShowFilters] = useState(false)

  // Fetch teachers
  useEffect(() => {
    loadTeachers()
  }, [filters])

  const loadTeachers = async () => {
    setLoading(true)
    try {
      let query = supabase
        .from('teachers')
        .select('*, profiles:user_id(*)')
        .eq('status', 'approved')

      // Apply filters
      if (filters.availability === 'online') {
        query = query.eq('is_online', true)
      } else if (filters.availability === 'available') {
        query = query.eq('availability_status', true)
      }

      if (filters.subject) {
        query = query.contains('subjects', [filters.subject])
      }

      if (filters.minRating > 0) {
        query = query.gte('average_rating', filters.minRating)
      }

      const { data, error } = await query.order('average_rating', { ascending: false })

      if (error) throw error

      // Filter by search and price client-side
      let filtered = data || []
      
      if (filters.search) {
        filtered = filtered.filter(t => 
          t.full_name.toLowerCase().includes(filters.search.toLowerCase()) ||
          t.subjects?.some((s: string) => s.toLowerCase().includes(filters.search.toLowerCase()))
        )
      }

      if (filters.maxPrice) {
        const maxPrice = parseFloat(filters.maxPrice)
        filtered = filtered.filter(t => 
          (t.price_per_session && t.price_per_session <= maxPrice) ||
          (t.price_per_minute && t.price_per_minute * 60 <= maxPrice)
        )
      }

      setTeachers(filtered)
    } catch (error) {
      console.error('Error loading teachers:', error)
    } finally {
      setLoading(false)
    }
  }

  const subjects = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology', 
    'English', 'Hindi', 'Computer Science', 'History', 
    'Geography', 'Economics', 'Business Studies'
  ]

  const languages = ['English', 'Hindi', 'Bengali', 'Tamil', 'Telugu', 'Marathi']

  return (
    <div className="min-h-screen py-8 px-4 bg-background">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <FadeIn>
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-text-primary mb-2">
              Find Your Perfect Teacher
            </h1>
            <p className="text-text-secondary">
              Browse {teachers.length} verified teachers ready to help you learn
            </p>
          </div>
        </FadeIn>

        {/* Search and Filters */}
        <FadeIn delay={0.1}>
          <GlassCard className="p-6 mb-8">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
                  <input
                    type="text"
                    placeholder="Search teachers or subjects..."
                    value={filters.search}
                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    className="w-full pl-12 pr-4 py-3 rounded-xl glass border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary text-text-primary"
                  />
                </div>
              </div>

              {/* Filter Toggle */}
              <AnimatedButton
                variant="secondary"
                onClick={() => setShowFilters(!showFilters)}
                icon={<SlidersHorizontal className="w-5 h-5" />}
              >
                Filters
              </AnimatedButton>
            </div>

            {/* Filter Panel */}
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-6 pt-6 border-t border-gray-200 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Subject Filter */}
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Subject
                    </label>
                    <select
                      value={filters.subject}
                      onChange={(e) => setFilters({ ...filters, subject: e.target.value })}
                      className="w-full px-4 py-2 rounded-xl glass border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary text-text-primary"
                    >
                      <option value="">All Subjects</option>
                      {subjects.map(subject => (
                        <option key={subject} value={subject}>{subject}</option>
                      ))}
                    </select>
                  </div>

                  {/* Rating Filter */}
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Min Rating
                    </label>
                    <select
                      value={filters.minRating}
                      onChange={(e) => setFilters({ ...filters, minRating: parseFloat(e.target.value) })}
                      className="w-full px-4 py-2 rounded-xl glass border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary text-text-primary"
                    >
                      <option value="0">Any Rating</option>
                      <option value="4">4+ Stars</option>
                      <option value="4.5">4.5+ Stars</option>
                      <option value="4.8">4.8+ Stars</option>
                    </select>
                  </div>

                  {/* Price Filter */}
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Max Price
                    </label>
                    <input
                      type="number"
                      placeholder="₹500"
                      value={filters.maxPrice}
                      onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                      className="w-full px-4 py-2 rounded-xl glass border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary text-text-primary"
                    />
                  </div>

                  {/* Availability Filter */}
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Availability
                    </label>
                    <select
                      value={filters.availability}
                      onChange={(e) => setFilters({ ...filters, availability: e.target.value as any })}
                      className="w-full px-4 py-2 rounded-xl glass border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary text-text-primary"
                    >
                      <option value="all">All</option>
                      <option value="online">Online Now</option>
                      <option value="available">Available</option>
                      <option value="offline">Offline</option>
                    </select>
                  </div>
                </div>
              </motion.div>
            )}
          </GlassCard>
        </FadeIn>

        {/* Teachers Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : teachers.length === 0 ? (
          <FadeIn>
            <GlassCard className="p-12 text-center">
              <p className="text-text-secondary text-lg">
                No teachers found. Try adjusting your filters.
              </p>
            </GlassCard>
          </FadeIn>
        ) : (
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {teachers.map((teacher, i) => (
              <StaggerItem key={teacher.id}>
                <TeacherCard teacher={teacher} delay={i * 0.05} />
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}
      </div>
    </div>
  )
}

