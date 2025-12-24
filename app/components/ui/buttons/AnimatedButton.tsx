'use client'

import { motion } from 'framer-motion'
import { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { PremiumButton } from '../PremiumButton'

/**
 * Animated Button Component
 * Enhanced button with micro-interactions
 */
interface AnimatedButtonProps {
  children?: ReactNode
  onClick?: () => void
  loading?: boolean
  disabled?: boolean
  variant?: 'primary' | 'secondary' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  type?: 'button' | 'submit' | 'reset'
  icon?: ReactNode
}

export function AnimatedButton({
  children,
  onClick,
  loading = false,
  disabled = false,
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  icon,
}: AnimatedButtonProps) {
  return (
    <motion.div
      whileHover={!disabled && !loading ? { scale: 1.02 } : {}}
      whileTap={!disabled && !loading ? { scale: 0.98 } : {}}
      transition={{ duration: 0.2 }}
    >
      <PremiumButton
        onClick={onClick}
        loading={loading}
        disabled={disabled}
        variant={variant}
        size={size}
        className={cn(className)}
        type={type}
      >
        {icon && <span className="mr-2">{icon}</span>}
        {children}
      </PremiumButton>
    </motion.div>
  )
}

