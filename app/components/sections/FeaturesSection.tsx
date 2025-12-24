'use client'

import { FadeIn, StaggerContainer, StaggerItem } from '@/components/animations/MotionProvider'
import { GlassCard } from '@/components/ui/GlassCard'
import { Zap, Video, Award, Headphones, Clock, Shield } from 'lucide-react'

/**
 * Features Section Component
 * Showcases platform features with animations
 */
export default function FeaturesSection() {
  const features = [
    {
      icon: Zap,
      title: 'Instant Matching',
      description: 'Get matched with verified tutors in seconds, not minutes.',
    },
    {
      icon: Video,
      title: 'Live Video Sessions',
      description: 'HD video calls with interactive whiteboard for real-time learning.',
    },
    {
      icon: Shield,
      title: 'Verified Tutors',
      description: 'All tutors are background-checked and verified for quality.',
    },
    {
      icon: Clock,
      title: '24/7 Availability',
      description: 'Get help anytime, anywhere. No more waiting for office hours.',
    },
    {
      icon: Award,
      title: 'Quality Guaranteed',
      description: 'Rated 4.9/5 by students. We ensure the best learning experience.',
    },
    {
      icon: Headphones,
      title: 'Expert Support',
      description: 'Our support team is always ready to help you succeed.',
    },
  ]

  return (
    <section className="py-20 px-4">
      <div className="container mx-auto max-w-6xl">
        <FadeIn>
          <h2 className="text-4xl font-bold text-center text-text-primary mb-4">
            Why Choose Mentora?
          </h2>
          <p className="text-center text-text-secondary mb-12">
            Everything you need for instant doubt solving
          </p>
        </FadeIn>

        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <StaggerItem key={i}>
              <GlassCard className="p-6 h-full">
                <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-text-primary mb-2">
                  {feature.title}
                </h3>
                <p className="text-text-secondary">
                  {feature.description}
                </p>
              </GlassCard>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  )
}


