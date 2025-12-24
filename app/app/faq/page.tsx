'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { GlassCard } from '@/components/ui/GlassCard'
import { HelpCircle, ChevronDown } from 'lucide-react'

const faqs = [
  {
    q: "How does Mentora work?",
    a: "Students post their doubts, and we instantly match them with available tutors. Once matched, they join a video session to solve the doubt together. Sessions are billed per minute, and you only pay for the time you use."
  },
  {
    q: "How much does it cost?",
    a: "Session costs vary based on the tutor's hourly rate and session duration. Most sessions range from ₹200-500 for 30 minutes. You only pay for the actual time used, making it affordable and flexible."
  },
  {
    q: "How do I become a tutor?",
    a: "Sign up as a tutor, complete your profile with qualifications and subjects, and get verified by our team. Once verified, you can set your availability and hourly rate, and start receiving requests from students."
  },
  {
    q: "What subjects are available?",
    a: "We support all major subjects including Mathematics, Physics, Chemistry, Biology, English, Computer Science, and more. Check tutor profiles for specific subjects they teach."
  },
  {
    q: "Can I cancel a session?",
    a: "Yes, you can cancel sessions up to 30 minutes before the start time without charges. Late cancellations may incur a small fee. Refunds are processed according to our refund policy."
  },
  {
    q: "How do payments work?",
    a: "Students pay upfront through secure Razorpay integration. Tutors receive 70% of the session fee, with 30% as platform commission. Payments are processed automatically after session completion."
  },
  {
    q: "Is my data secure?",
    a: "Yes, we use industry-standard encryption and security measures to protect your data. All payments are processed securely, and we never share your personal information with third parties. See our Privacy Policy for details."
  },
  {
    q: "What if I'm not satisfied with a session?",
    a: "Contact our support team within 24 hours, and we'll work to resolve any issues. Refunds are available in certain cases. We're committed to ensuring quality learning experiences."
  },
  {
    q: "How quickly will I get matched with a tutor?",
    a: "Most students are matched with a tutor within 30-60 seconds. During peak hours, it may take up to 2-3 minutes. We ensure you get the best available tutor for your subject."
  },
  {
    q: "Can I schedule sessions in advance?",
    a: "Currently, we focus on instant on-demand sessions. However, you can request help anytime, and we'll match you with available tutors immediately. Scheduled sessions are coming soon!"
  }
]

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <div className="min-h-screen py-20 px-4">
      <div className="container mx-auto max-w-4xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent">
            Frequently Asked Questions
          </h1>
          <p className="text-xl text-text-secondary max-w-2xl mx-auto">
            Find answers to common questions about Mentora
          </p>
        </motion.div>
        
        {/* FAQ Items */}
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <GlassCard
                className="cursor-pointer"
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-10 h-10 rounded-lg bg-gradient-primary flex items-center justify-center flex-shrink-0 mt-1">
                      <HelpCircle className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-text-primary mb-2">
                        {faq.q}
                      </h3>
                      <AnimatePresence>
                        {openIndex === index && (
                          <motion.p
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="text-text-secondary leading-relaxed"
                          >
                            {faq.a}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                  <motion.div
                    animate={{ rotate: openIndex === index ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex-shrink-0"
                  >
                    <ChevronDown className="w-5 h-5 text-text-secondary" />
                  </motion.div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="mt-12"
        >
          <GlassCard className="text-center">
            <h2 className="text-2xl font-bold text-text-primary mb-4">
              Still have questions?
            </h2>
            <p className="text-text-secondary mb-6">
              Contact our support team and we'll be happy to help
            </p>
            <a href="/contact">
              <button className="px-6 py-3 bg-gradient-primary text-white rounded-xl font-semibold hover:scale-105 transition-transform">
                Contact Support
              </button>
            </a>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  )
}
