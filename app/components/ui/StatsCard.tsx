'use client'

import { motion } from 'framer-motion'
import { LucideIcon } from 'lucide-react'

interface StatsCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  trend?: string
  delay?: number
  gradient?: string
}

export function StatsCard({ title, value, icon: Icon, trend, delay = 0, gradient }: StatsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ scale: 1.05, y: -5 }}
      className="card-glass group"
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-xl ${gradient || 'bg-gradient-primary'}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        {trend && (
          <span className="text-sm text-success font-medium">{trend}</span>
        )}
      </div>
      <h3 className="text-2xl font-bold text-text-primary mb-1">{value}</h3>
      <p className="text-sm text-text-secondary">{title}</p>
    </motion.div>
  )
}

