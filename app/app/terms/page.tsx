import { Metadata } from 'next'
import { GlassCard } from '@/components/ui/GlassCard'
import { FileCheck, Users, CreditCard, Shield } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Terms of Service | Mentora',
  description: 'Mentora Terms of Service - Read our terms and conditions for using the platform. Understand your rights and responsibilities.',
  openGraph: {
    title: 'Terms of Service - Mentora',
    description: 'Terms and conditions for using Mentora platform.',
  },
}

export default function TermsPage() {
  return (
    <div className="min-h-screen py-20 px-4">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent">
            Terms of Service
          </h1>
          <p className="text-text-secondary">
            Last Updated: {new Date().toLocaleDateString()}
          </p>
        </div>
        
        <div className="space-y-8">
          <GlassCard>
            <div className="flex items-start gap-4 mb-4">
              <FileCheck className="w-8 h-8 text-primary flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold text-text-primary mb-4">1. Acceptance of Terms</h2>
                <p className="text-text-secondary leading-relaxed">
                  By accessing or using Mentora, you agree to be bound by these Terms. If you 
                  disagree with any part of these terms, you may not access the service.
                </p>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-start gap-4 mb-4">
              <Users className="w-8 h-8 text-primary flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold text-text-primary mb-4">2. User Accounts</h2>
                <ul className="space-y-3 text-text-secondary">
                  <li className="flex items-start gap-3">
                    <span className="text-primary mt-1">•</span>
                    <span>You must provide accurate and complete information</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-primary mt-1">•</span>
                    <span>You are responsible for maintaining account security</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-primary mt-1">•</span>
                    <span>You must be at least 13 years old to use the service</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-primary mt-1">•</span>
                    <span>One account per person</span>
                  </li>
                </ul>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-start gap-4 mb-4">
              <CreditCard className="w-8 h-8 text-primary flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold text-text-primary mb-4">3. Payment Terms</h2>
                <ul className="space-y-3 text-text-secondary">
                  <li className="flex items-start gap-3">
                    <span className="text-primary mt-1">•</span>
                    <span>All payments are processed securely through Razorpay</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-primary mt-1">•</span>
                    <span>Session fees are charged based on duration and tutor rates</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-primary mt-1">•</span>
                    <span>Platform commission is 30% of session fee</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-primary mt-1">•</span>
                    <span>Refunds are subject to our refund policy</span>
                  </li>
                </ul>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <h2 className="text-2xl font-bold text-text-primary mb-4">4. Tutor Responsibilities</h2>
            <ul className="space-y-3 text-text-secondary">
              <li className="flex items-start gap-3">
                <span className="text-primary mt-1">•</span>
                <span>Tutors must provide accurate qualifications</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary mt-1">•</span>
                <span>Tutors must maintain professional conduct</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary mt-1">•</span>
                <span>Tutors must respond to requests in a timely manner</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary mt-1">•</span>
                <span>Tutors must complete sessions as agreed</span>
              </li>
            </ul>
          </GlassCard>

          <GlassCard>
            <h2 className="text-2xl font-bold text-text-primary mb-4">5. Student Responsibilities</h2>
            <ul className="space-y-3 text-text-secondary">
              <li className="flex items-start gap-3">
                <span className="text-primary mt-1">•</span>
                <span>Students must provide accurate information</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary mt-1">•</span>
                <span>Students must respect tutors and maintain appropriate conduct</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary mt-1">•</span>
                <span>Students must pay for completed sessions</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary mt-1">•</span>
                <span>Students must provide honest feedback</span>
              </li>
            </ul>
          </GlassCard>

          <GlassCard>
            <h2 className="text-2xl font-bold text-text-primary mb-4">6. Cancellation Policy</h2>
            <p className="text-text-secondary leading-relaxed">
              Sessions can be cancelled up to 30 minutes before start time. Late cancellations 
              may incur charges. Refunds are processed according to our refund policy.
            </p>
          </GlassCard>

          <GlassCard>
            <div className="flex items-start gap-4 mb-4">
              <Shield className="w-8 h-8 text-primary flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold text-text-primary mb-4">7. Limitation of Liability</h2>
                <p className="text-text-secondary leading-relaxed">
                  Mentora is provided "as is" without warranties. We are not liable for any 
                  indirect, incidental, or consequential damages arising from use of the service.
                </p>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <h2 className="text-2xl font-bold text-text-primary mb-4">Contact</h2>
            <p className="text-text-secondary leading-relaxed">
              For questions about these Terms, contact us at{' '}
              <a href="mailto:support@mentora.com" className="text-primary hover:underline">
                support@mentora.com
              </a>
            </p>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}
