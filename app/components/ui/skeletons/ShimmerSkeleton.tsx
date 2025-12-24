'use client'

import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'

/**
 * Premium Shimmer Skeleton Component
 * Enterprise-grade loading state with smooth shimmer effect
 */
interface ShimmerSkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'card' | 'text' | 'avatar' | 'button'
  animate?: boolean
}

export function ShimmerSkeleton({ 
  className, 
  variant = 'default',
  animate = true,
  ...props 
}: ShimmerSkeletonProps) {
  const baseClasses = 'relative overflow-hidden rounded-lg'
  
  const variantClasses = {
    default: 'bg-white/5',
    card: 'bg-white/10 backdrop-blur-sm',
    text: 'bg-white/5 h-4',
    avatar: 'bg-white/10 rounded-full',
    button: 'bg-white/10 h-10 rounded-xl'
  }

  return (
    <div
      className={cn(baseClasses, variantClasses[variant], className)}
      {...props}
    >
      {animate && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
          animate={{
            x: ['-100%', '100%'],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'linear',
          }}
          style={{ width: '50%' }}
        />
      )}
      <div className="relative h-full w-full" />
    </div>
  )
}

/**
 * Card Skeleton with shimmer
 */
export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('glass rounded-2xl p-6 space-y-4', className)}>
      <div className="flex items-center gap-4">
        <ShimmerSkeleton variant="avatar" className="w-12 h-12" />
        <div className="flex-1 space-y-2">
          <ShimmerSkeleton variant="text" className="w-3/4" />
          <ShimmerSkeleton variant="text" className="w-1/2" />
        </div>
      </div>
      <ShimmerSkeleton variant="text" className="w-full" />
      <ShimmerSkeleton variant="text" className="w-5/6" />
      <ShimmerSkeleton variant="text" className="w-4/6" />
    </div>
  )
}

/**
 * List Skeleton with staggered animation
 */
export function ListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
        >
          <CardSkeleton />
        </motion.div>
      ))}
    </div>
  )
}

/**
 * Dashboard Stats Skeleton
 */
export function StatsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {[1, 2, 3].map((i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.1 }}
        >
          <div className="glass rounded-2xl p-6">
            <ShimmerSkeleton variant="text" className="w-1/3 mb-4" />
            <ShimmerSkeleton variant="text" className="w-1/2 h-8 mb-2" />
            <ShimmerSkeleton variant="text" className="w-2/3 h-4" />
          </div>
        </motion.div>
      ))}
    </div>
  )
}

/**
 * Table Skeleton
 */
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="glass rounded-2xl overflow-hidden">
      <div className="p-4 border-b border-white/10">
        <ShimmerSkeleton variant="text" className="w-1/4 h-6" />
      </div>
      <div className="divide-y divide-white/10">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="p-4 flex items-center gap-4">
            <ShimmerSkeleton variant="avatar" className="w-10 h-10" />
            <div className="flex-1 space-y-2">
              <ShimmerSkeleton variant="text" className="w-1/3" />
              <ShimmerSkeleton variant="text" className="w-1/4" />
            </div>
            <ShimmerSkeleton variant="button" className="w-24" />
          </div>
        ))}
      </div>
    </div>
  )
}

