import { Metadata } from 'next'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { GlassCard } from '@/components/ui/GlassCard'
import { PremiumButton } from '@/components/ui/PremiumButton'
import { Check, Zap, Crown, Sparkles } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Pricing - Affordable Tutoring Plans | Mentora',
  description: 'Transparent pricing for instant doubt solving. Pay only for what you use. No subscriptions, no hidden fees.',
  openGraph: {
    title: 'Pricing - Mentora',
    description: 'Affordable and transparent pricing for instant tutoring.',
  },
}

export default function PricingPage() {
  const plans = [
    {
      name: 'Pay Per Session',
      icon: Zap,
      price: 'Starting at ₹200',
      description: 'Pay only for the time you use',
      features: [
        'Instant tutor matching',
        'Pay per minute',
        'No subscription fees',
        'All subjects available',
        '24/7 availability',
        'Session recordings'
      ],
      popular: false
    },
    {
      name: 'Student Plan',
      icon: Crown,
      price: '₹999/month',
      description: 'Unlimited sessions for students',
      features: [
        'Unlimited sessions',
        'Priority matching',
        'All subjects included',
        'Session recordings',
        'Progress tracking',
        'Dedicated support'
      ],
      popular: true
    },
    {
      name: 'Tutor Earnings',
      icon: Sparkles,
      price: '70% Commission',
      description: 'Earn while teaching',
      features: [
        'Set your own rates',
        '70% of session fee',
        'Flexible schedule',
        'Verified profile',
        'Secure payments',
        'Performance analytics'
      ],
      popular: false
    }
  ]

  return (
    <div className="min-h-screen py-20 px-4">
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent">
            Simple, Transparent Pricing
          </h1>
          <p className="text-xl text-text-secondary max-w-2xl mx-auto">
            Choose the plan that works best for you. No hidden fees, no surprises.
          </p>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {plans.map((plan, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <GlassCard className={`relative ${plan.popular ? 'ring-2 ring-primary' : ''}`}>
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-primary text-white text-sm font-semibold">
                    Most Popular
                  </div>
                )}
                <div className="text-center mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center mx-auto mb-4">
                    <plan.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-text-primary mb-2">{plan.name}</h3>
                  <p className="text-3xl font-bold text-primary mb-2">{plan.price}</p>
                  <p className="text-text-secondary">{plan.description}</p>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
                      <span className="text-text-primary">{feature}</span>
                    </li>
                  ))}
                </ul>
                {plan.name === 'Tutor Earnings' ? (
                  <Link href="/register/tutor">
                    <PremiumButton className="w-full" size="lg">
                      Become a Tutor
                    </PremiumButton>
                  </Link>
                ) : (
                  <Link href="/register/student">
                    <PremiumButton className="w-full" size="lg" variant={plan.popular ? 'primary' : 'outline'}>
                      Get Started
                    </PremiumButton>
                  </Link>
                )}
              </GlassCard>
            </motion.div>
          ))}
        </div>

        {/* FAQ Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <GlassCard>
            <h2 className="text-2xl font-bold text-text-primary mb-6">Frequently Asked Questions</h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-text-primary mb-2">How does pay-per-session work?</h3>
                <p className="text-text-secondary">
                  You only pay for the actual time used in the session. Most 30-minute sessions cost ₹200-500 
                  depending on the tutor's rate.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-text-primary mb-2">Can I cancel my subscription?</h3>
                <p className="text-text-secondary">
                  Yes, you can cancel anytime. No questions asked, no penalties.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-text-primary mb-2">Are there any hidden fees?</h3>
                <p className="text-text-secondary">
                  No. What you see is what you pay. No hidden charges, no surprises.
                </p>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  )
}

