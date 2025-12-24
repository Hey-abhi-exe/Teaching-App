'use client'

import { motion } from 'framer-motion'
import { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { GlassCard } from '../GlassCard'

/**
 * Animated Card Component
 * Premium card with hover effects and smooth animations
 */
interface AnimatedCardProps {
  children: ReactNode
  className?: string
  hover?: boolean
  delay?: number
  onClick?: () => void
}

export function AnimatedCard({ 
  children, 
  className,
  hover = true,
  delay = 0,
  onClick
}: AnimatedCardProps) {
  const MotionCard = motion(GlassCard)

  return (
    <MotionCard
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: 'easeOut' }}
      whileHover={hover ? { 
        y: -4, 
        scale: 1.02,
        transition: { duration: 0.2 }
      } : undefined}
      whileTap={onClick ? { scale: 0.98 } : undefined}
      onClick={onClick}
      className={cn('cursor-pointer transition-all', className)}
    >
      {children}
    </MotionCard>
  )
}

/**
 * Stats Card with Animation
 */
export function AnimatedStatsCard({
  title,
  value,
  icon: Icon,
  gradient,
  delay = 0,
}: {
  title: string
  value: string | number
  icon: any
  gradient?: string
  delay?: number
}) {
  return (
    <AnimatedCard delay={delay} className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className={cn(
          'w-12 h-12 rounded-xl flex items-center justify-center',
          gradient || 'bg-gradient-primary'
        )}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
      <div>
        <p className="text-text-secondary text-sm mb-1">{title}</p>
        <motion.p
          className="text-2xl font-bold text-text-primary"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: delay + 0.2, duration: 0.3 }}
        >
          {value}
        </motion.p>
      </div>
    </AnimatedCard>
  )
}

