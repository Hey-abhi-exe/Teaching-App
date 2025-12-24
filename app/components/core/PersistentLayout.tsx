'use client'

import { ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

/**
 * Persistent Layout Component
 * Maintains layout state across route changes for zero-reload feel
 */
export function PersistentLayout({ children }: { children: ReactNode }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="layout"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="min-h-screen"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}

