import { Metadata } from 'next'
import Link from 'next/link'
import { GlassCard } from '@/components/ui/GlassCard'
import { PremiumButton } from '@/components/ui/PremiumButton'
import { BookOpen, HelpCircle, MessageCircle, Mail } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Help Center | Mentora',
  description: 'Get help with using Mentora platform. Find guides, tutorials, and support resources.',
  openGraph: {
    title: 'Help Center - Mentora',
    description: 'Get help and support for Mentora platform.',
  },
}

export default function HelpPage() {
  return (
    <div className="min-h-screen py-20 px-4">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent">
            Help Center
          </h1>
          <p className="text-xl text-text-secondary max-w-2xl mx-auto">
            Everything you need to know about using Mentora
          </p>
        </div>
        
        <div className="space-y-8">
          <GlassCard>
            <div className="flex items-start gap-4 mb-6">
              <BookOpen className="w-8 h-8 text-primary flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold text-text-primary mb-4">Getting Started</h2>
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold text-text-primary mb-3">For Students:</h3>
                    <ol className="list-decimal list-inside space-y-2 text-text-secondary ml-4">
                      <li>Create an account and complete your profile</li>
                      <li>Add money to your wallet</li>
                      <li>Post your doubt and wait for tutor matching</li>
                      <li>Join the video session when matched</li>
                      <li>Rate your tutor after the session</li>
                    </ol>
                  </div>
                  <div>
                    <h3 className="font-semibold text-text-primary mb-3">For Tutors:</h3>
                    <ol className="list-decimal list-inside space-y-2 text-text-secondary ml-4">
                      <li>Sign up as a tutor</li>
                      <li>Complete your profile with qualifications</li>
                      <li>Get verified by our team</li>
                      <li>Set your availability and hourly rate</li>
                      <li>Start receiving and accepting requests</li>
                    </ol>
                  </div>
                </div>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-start gap-4 mb-4">
              <HelpCircle className="w-8 h-8 text-primary flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold text-text-primary mb-4">Common Issues</h2>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-text-primary mb-2">Can't find a tutor?</h3>
                    <p className="text-text-secondary">
                      Try posting during peak hours or check if tutors are available for your subject. 
                      You can also try posting with different urgency levels.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-text-primary mb-2">Payment issues?</h3>
                    <p className="text-text-secondary">
                      Ensure your payment method is valid and has sufficient funds. Contact support 
                      if payments are failing.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-text-primary mb-2">Video not working?</h3>
                    <p className="text-text-secondary">
                      Check your internet connection and browser permissions. Try refreshing the page 
                      or using a different browser.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-start gap-4 mb-4">
              <MessageCircle className="w-8 h-8 text-primary flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold text-text-primary mb-4">Need More Help?</h2>
                <p className="text-text-secondary mb-6">
                  If you can't find what you're looking for, contact our support team:
                </p>
                <ul className="space-y-3 text-text-secondary mb-6">
                  <li className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-primary" />
                    <span>Email: <a href="mailto:support@mentora.com" className="text-primary hover:underline">support@mentora.com</a></span>
                  </li>
                  <li className="flex items-center gap-3">
                    <MessageCircle className="w-5 h-5 text-primary" />
                    <span>Response time: Within 24 hours</span>
                  </li>
                </ul>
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
