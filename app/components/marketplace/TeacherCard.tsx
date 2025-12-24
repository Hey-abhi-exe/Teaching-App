'use client'

import { motion } from 'framer-motion'
import { Star, Clock, MessageCircle, Video, Phone, MapPin } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AnimatedButton } from '../ui/buttons/AnimatedButton'
import Link from 'next/link'

interface TeacherCardProps {
  teacher: {
    id: string
    full_name: string
    profile_picture?: string
    subjects: string[]
    experience_years: number
    average_rating: number
    total_reviews: number
    price_per_session?: number
    price_per_minute?: number
    is_online: boolean
    availability_status: boolean
    languages: string[]
  }
  delay?: number
}

/**
 * Premium Teacher Card Component
 * Shows teacher info with availability status and quick actions
 */
export function TeacherCard({ teacher, delay = 0 }: TeacherCardProps) {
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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: 'easeOut' }}
      whileHover={{ y: -4, scale: 1.02 }}
      className="glass rounded-3xl p-6 hover:glass-strong transition-all duration-300"
    >
      {/* Header with Avatar and Status */}
      <div className="flex items-start gap-4 mb-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center overflow-hidden">
            {teacher.profile_picture ? (
              <img 
                src={teacher.profile_picture} 
                alt={teacher.full_name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-2xl font-bold text-white">
                {teacher.full_name.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          {/* Online Status Indicator */}
          <div className={cn(
            'absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white',
            statusColor
          )} />
        </div>

        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-xl font-bold text-text-primary">
              {teacher.full_name}
            </h3>
            <span className={cn(
              'text-xs font-semibold px-2 py-1 rounded-full',
              statusColor,
              'text-white'
            )}>
              {statusText}
            </span>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-2 mb-2">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-accent text-accent" />
              <span className="text-sm font-semibold text-text-primary">
                {teacher.average_rating.toFixed(1)}
              </span>
            </div>
            <span className="text-sm text-text-secondary">
              ({teacher.total_reviews} reviews)
            </span>
          </div>

          {/* Experience */}
          <div className="flex items-center gap-4 text-sm text-text-secondary">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{teacher.experience_years} years</span>
            </div>
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              <span>{teacher.languages.join(', ')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Subjects */}
      <div className="flex flex-wrap gap-2 mb-4">
        {teacher.subjects.slice(0, 3).map((subject, i) => (
          <span
            key={i}
            className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium"
          >
            {subject}
          </span>
        ))}
        {teacher.subjects.length > 3 && (
          <span className="px-3 py-1 rounded-full bg-gray-100 text-text-secondary text-xs font-medium">
            +{teacher.subjects.length - 3} more
          </span>
        )}
      </div>

      {/* Pricing */}
      <div className="mb-4">
        {teacher.price_per_session ? (
          <div className="text-lg font-bold text-text-primary">
            ₹{teacher.price_per_session}
            <span className="text-sm font-normal text-text-secondary">/session</span>
          </div>
        ) : (
          <div className="text-lg font-bold text-text-primary">
            ₹{teacher.price_per_minute}
            <span className="text-sm font-normal text-text-secondary">/minute</span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Link href={`/teachers/${teacher.id}`} className="flex-1">
          <AnimatedButton variant="primary" size="sm" className="w-full">
            View Profile
          </AnimatedButton>
        </Link>
        {teacher.is_online && (
          <>
            <AnimatedButton 
              variant="secondary" 
              size="sm"
              icon={<MessageCircle className="w-4 h-4" />}
            >
              Chat
            </AnimatedButton>
            <AnimatedButton 
              variant="secondary" 
              size="sm"
              icon={<Phone className="w-4 h-4" />}
            >
              Call
            </AnimatedButton>
          </>
        )}
      </div>
    </motion.div>
  )
}

