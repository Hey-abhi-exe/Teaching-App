'use client'

import dynamic from 'next/dynamic'
import { Suspense } from 'react'
import { HeroSection } from '@/components/sections/HeroSection'
import { FeaturedTeachers } from '@/components/sections/FeaturedTeachers'
import { StatsSkeleton } from '@/components/ui/skeletons/ShimmerSkeleton'
import { FadeIn, StaggerContainer, StaggerItem } from '@/components/animations/MotionProvider'
import { GlassCard } from '@/components/ui/GlassCard'
import { Check, Zap, Shield, Clock } from 'lucide-react'

// Dynamic imports for better performance
const FeaturesSection = dynamic(() => import('@/components/sections/FeaturesSection'), {
  loading: () => <StatsSkeleton />
})

/**
 * Home Page
 * Premium landing page with animations and SEO content
 */
export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <HeroSection />

      {/* Features Section */}
      <Suspense fallback={<StatsSkeleton />}>
        <FeaturesSection />
      </Suspense>

      {/* Featured Teachers */}
      <Suspense fallback={<StatsSkeleton />}>
        <FeaturedTeachers />
      </Suspense>

      {/* How It Works */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <FadeIn>
            <h2 className="text-4xl font-bold text-center text-text-primary mb-4">
              How It Works
            </h2>
            <p className="text-center text-text-secondary mb-12">
              Get instant help in three simple steps
            </p>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <StaggerItem>
              <GlassCard className="p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-primary flex items-center justify-center mx-auto mb-6">
                  <Zap className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-text-primary mb-4">1. Request Help</h3>
                <p className="text-text-secondary">
                  Describe your doubt and submit a request. Our AI matches you with the best tutor.
                </p>
              </GlassCard>
            </StaggerItem>

            <StaggerItem>
              <GlassCard className="p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-primary flex items-center justify-center mx-auto mb-6">
                  <Clock className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-text-primary mb-4">2. Get Matched</h3>
                <p className="text-text-secondary">
                  Within seconds, you'll be connected with a verified tutor ready to help.
                </p>
              </GlassCard>
            </StaggerItem>

            <StaggerItem>
              <GlassCard className="p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-primary flex items-center justify-center mx-auto mb-6">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-text-primary mb-4">3. Learn & Grow</h3>
                <p className="text-text-secondary">
                  Solve your doubt in a live session with video, whiteboard, and instant feedback.
                </p>
              </GlassCard>
            </StaggerItem>
          </StaggerContainer>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-20 px-4 bg-gradient-to-b from-background to-background/50">
        <div className="container mx-auto max-w-4xl">
          <FadeIn>
            <GlassCard className="p-12 text-center">
              <h2 className="text-3xl font-bold text-text-primary mb-6">
                Trusted by Students Worldwide
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-8">
                {[
                  { label: '10K+', sub: 'Students' },
                  { label: '500+', sub: 'Tutors' },
                  { label: '4.9★', sub: 'Rating' },
                  { label: '24/7', sub: 'Available' },
                ].map((stat, i) => (
                  <FadeIn key={i} delay={i * 0.1}>
                    <div>
                      <div className="text-3xl font-bold text-primary mb-2">{stat.label}</div>
                      <div className="text-text-secondary text-sm">{stat.sub}</div>
                    </div>
                  </FadeIn>
                ))}
              </div>
            </GlassCard>
          </FadeIn>
        </div>
      </section>
    </div>
  )
}
