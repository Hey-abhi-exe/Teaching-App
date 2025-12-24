'use client'

import { motion } from 'framer-motion'
import { ArrowRight, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { AnimatedButton } from '../ui/buttons/AnimatedButton'

/**
 * Hero Section Component
 * Premium landing page hero with animations
 */
export function HeroSection() {
  return (
    <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-background" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Main Heading */}
          <motion.h1
            className="text-5xl md:text-7xl font-bold text-text-primary mb-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            Instant Doubt Solving
            <br />
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Anytime, Anywhere
            </span>
          </motion.h1>

          {/* Subheading */}
          <motion.p
            className="text-xl md:text-2xl text-text-secondary mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
          >
            Connect with verified tutors instantly. Solve your study doubts in real-time.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4, ease: 'easeOut' }}
          >
            <Link href="/register/student">
              <AnimatedButton size="lg" icon={<Sparkles className="w-5 h-5" />}>
                Get Started Free
                <ArrowRight className="w-5 h-5 ml-2" />
              </AnimatedButton>
            </Link>
            <Link href="/login">
              <AnimatedButton variant="secondary" size="lg">
                Sign In
              </AnimatedButton>
            </Link>
          </motion.div>

          {/* Trust Indicators */}
          <motion.div
            className="mt-12 flex flex-wrap justify-center gap-8 text-text-secondary"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <div className="text-center">
              <div className="text-2xl font-bold text-text-primary">10K+</div>
              <div className="text-sm">Students</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-text-primary">500+</div>
              <div className="text-sm">Tutors</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-text-primary">4.9★</div>
              <div className="text-sm">Rating</div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

