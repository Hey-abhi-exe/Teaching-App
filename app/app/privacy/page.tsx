import { Metadata } from 'next'
import { GlassCard } from '@/components/ui/GlassCard'
import { Shield, Lock, Eye, FileText } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Privacy Policy | Mentora',
  description: 'Mentora Privacy Policy - Learn how we collect, use, and protect your personal information. Your privacy is our priority.',
  openGraph: {
    title: 'Privacy Policy - Mentora',
    description: 'Learn how Mentora protects your privacy and data.',
  },
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen py-20 px-4">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent">
            Privacy Policy
          </h1>
          <p className="text-text-secondary">
            Last Updated: {new Date().toLocaleDateString()}
          </p>
        </div>
        
        <div className="space-y-8">
          <GlassCard>
            <div className="flex items-start gap-4 mb-4">
              <Shield className="w-8 h-8 text-primary flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold text-text-primary mb-4">Our Commitment</h2>
                <p className="text-text-secondary leading-relaxed">
                  At Mentora, we are committed to protecting your privacy. This Privacy Policy 
                  explains how we collect, use, and safeguard your information when you use our 
                  platform.
                </p>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-start gap-4 mb-4">
              <FileText className="w-8 h-8 text-primary flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold text-text-primary mb-4">Information We Collect</h2>
                <ul className="space-y-3 text-text-secondary">
                  <li className="flex items-start gap-3">
                    <span className="text-primary mt-1">•</span>
                    <span><strong className="text-text-primary">Personal information:</strong> Name, email, phone number, profile picture</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-primary mt-1">•</span>
                    <span><strong className="text-text-primary">Academic information:</strong> Grade, subjects, institution</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-primary mt-1">•</span>
                    <span><strong className="text-text-primary">Payment information:</strong> Processed securely through Razorpay</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-primary mt-1">•</span>
                    <span><strong className="text-text-primary">Session data:</strong> Session recordings, notes, and communication records</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-primary mt-1">•</span>
                    <span><strong className="text-text-primary">Usage data:</strong> Analytics and platform interaction data</span>
                  </li>
                </ul>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-start gap-4 mb-4">
              <Eye className="w-8 h-8 text-primary flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold text-text-primary mb-4">How We Use Your Information</h2>
                <ul className="space-y-3 text-text-secondary">
                  <li className="flex items-start gap-3">
                    <span className="text-primary mt-1">•</span>
                    <span>To provide and improve our services</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-primary mt-1">•</span>
                    <span>To match you with appropriate tutors</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-primary mt-1">•</span>
                    <span>To process payments and transactions</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-primary mt-1">•</span>
                    <span>To send notifications and updates</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-primary mt-1">•</span>
                    <span>To analyze usage patterns and improve user experience</span>
                  </li>
                </ul>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-start gap-4 mb-4">
              <Lock className="w-8 h-8 text-primary flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold text-text-primary mb-4">Data Security</h2>
                <p className="text-text-secondary leading-relaxed mb-4">
                  We use industry-standard security measures to protect your data:
                </p>
                <ul className="space-y-3 text-text-secondary">
                  <li className="flex items-start gap-3">
                    <span className="text-primary mt-1">•</span>
                    <span>End-to-end encryption for all communications</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-primary mt-1">•</span>
                    <span>Secure payment processing through Razorpay</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-primary mt-1">•</span>
                    <span>Regular security audits and updates</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-primary mt-1">•</span>
                    <span>We never share your personal information with third parties without your consent</span>
                  </li>
                </ul>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <h2 className="text-2xl font-bold text-text-primary mb-4">Your Rights</h2>
            <p className="text-text-secondary leading-relaxed mb-4">
              You have the right to:
            </p>
            <ul className="space-y-3 text-text-secondary">
              <li className="flex items-start gap-3">
                <span className="text-primary mt-1">•</span>
                <span>Access your personal information</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary mt-1">•</span>
                <span>Update or correct your information</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary mt-1">•</span>
                <span>Delete your account and data</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary mt-1">•</span>
                <span>Opt-out of marketing communications</span>
              </li>
            </ul>
            <p className="text-text-secondary mt-4">
              Contact us at <a href="mailto:support@mentora.com" className="text-primary hover:underline">support@mentora.com</a> for assistance.
            </p>
          </GlassCard>

          <GlassCard>
            <h2 className="text-2xl font-bold text-text-primary mb-4">Contact Us</h2>
            <p className="text-text-secondary leading-relaxed">
              If you have any questions about this Privacy Policy, please contact us at{' '}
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
