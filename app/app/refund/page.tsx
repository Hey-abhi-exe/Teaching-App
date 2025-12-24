import { Metadata } from 'next'
import { GlassCard } from '@/components/ui/GlassCard'
import { PremiumButton } from '@/components/ui/PremiumButton'
import { CheckCircle, XCircle, Clock, Mail } from 'lucide-react'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Refund Policy | Mentora',
  description: 'Mentora Refund Policy - Learn about our refund process, eligibility, and terms.',
  openGraph: {
    title: 'Refund Policy - Mentora',
    description: 'Refund policy and terms for Mentora platform.',
  },
}

export default function RefundPage() {
  return (
    <div className="min-h-screen py-20 px-4">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent">
            Refund Policy
          </h1>
          <p className="text-text-secondary">
            Fair and transparent refund process
          </p>
        </div>
        
        <div className="space-y-8">
          <GlassCard>
            <div className="flex items-start gap-4 mb-4">
              <CheckCircle className="w-8 h-8 text-success flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold text-text-primary mb-4">Refund Eligibility</h2>
                <p className="text-text-secondary mb-4">
                  Refunds are available in the following cases:
                </p>
                <ul className="space-y-3 text-text-secondary">
                  <li className="flex items-start gap-3">
                    <span className="text-success mt-1">✓</span>
                    <span>Session cancelled by tutor without notice</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-success mt-1">✓</span>
                    <span>Technical issues preventing session completion</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-success mt-1">✓</span>
                    <span>Session quality issues reported within 24 hours</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-success mt-1">✓</span>
                    <span>Duplicate payments or payment errors</span>
                  </li>
                </ul>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-start gap-4 mb-4">
              <Clock className="w-8 h-8 text-primary flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold text-text-primary mb-4">Refund Process</h2>
                <ol className="list-decimal list-inside space-y-3 text-text-secondary ml-4">
                  <li>Contact support@mentora.com with your session ID</li>
                  <li>Provide reason for refund request</li>
                  <li>Our team will review within 48 hours</li>
                  <li>If approved, refund will be processed within 5-7 business days</li>
                </ol>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-start gap-4 mb-4">
              <XCircle className="w-8 h-8 text-red-400 flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold text-text-primary mb-4">Non-Refundable Cases</h2>
                <ul className="space-y-3 text-text-secondary">
                  <li className="flex items-start gap-3">
                    <span className="text-red-400 mt-1">✗</span>
                    <span>Completed sessions (unless quality issues are proven)</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-red-400 mt-1">✗</span>
                    <span>Cancellations less than 30 minutes before session</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-red-400 mt-1">✗</span>
                    <span>Student no-show or late arrival</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-red-400 mt-1">✗</span>
                    <span>Refund requests after 7 days of session completion</span>
                  </li>
                </ul>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <h2 className="text-2xl font-bold text-text-primary mb-4">Partial Refunds</h2>
            <p className="text-text-secondary leading-relaxed">
              Partial refunds may be issued if a session is cut short due to technical issues 
              or tutor unavailability. The refund amount will be proportional to the unused time.
            </p>
          </GlassCard>

          <GlassCard>
            <div className="flex items-start gap-4 mb-4">
              <Mail className="w-8 h-8 text-primary flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold text-text-primary mb-4">Contact</h2>
                <p className="text-text-secondary mb-6">
                  For refund requests, email us at{' '}
                  <a href="mailto:support@mentora.com" className="text-primary hover:underline">
                    support@mentora.com
                  </a>{' '}
                  with subject "Refund Request" and include your session ID and reason.
                </p>
                <Link href="/contact">
                  <PremiumButton>
                    Contact Support
                  </PremiumButton>
                </Link>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}
