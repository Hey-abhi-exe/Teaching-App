'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { CreditCard, CheckCircle, X } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { AnimatedButton } from '@/components/ui/buttons/AnimatedButton'
import { FadeIn, SlideIn } from '@/components/animations/MotionProvider'
import { ShimmerSkeleton } from '@/components/ui/skeletons/ShimmerSkeleton'
import { supabase } from '@/lib/supabaseClient'
import { getCurrentUser } from '@/lib/auth'
import toast from 'react-hot-toast'
import Script from 'next/script'

/**
 * Payment Page
 * Razorpay integration for session payment
 */
export default function PaymentPage() {
  const params = useParams()
  const router = useRouter()
  const bookingId = params.bookingId as string

  const [booking, setBooking] = useState<any>(null)
  const [teacher, setTeacher] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    loadData()
    loadRazorpayScript()
  }, [bookingId])

  const loadData = async () => {
    setLoading(true)
    try {
      const { user: currentUser } = await getCurrentUser()
      if (!currentUser) {
        router.push('/login')
        return
      }
      setUser(currentUser)

      // Load booking
      const { data: bookingData, error: bookingError } = await supabase
        .from('bookings')
        .select('*, teachers(*)')
        .eq('id', bookingId)
        .single()

      if (bookingError) throw bookingError
      setBooking(bookingData)
      setTeacher(bookingData.teachers)
    } catch (error: any) {
      console.error('Error loading payment data:', error)
      toast.error('Failed to load booking')
      router.push('/student/history')
    } finally {
      setLoading(false)
    }
  }

  const loadRazorpayScript = () => {
    if (typeof window !== 'undefined' && !(window as any).Razorpay) {
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.async = true
      document.body.appendChild(script)
    }
  }

  const handlePayment = async () => {
    if (!booking || !teacher) return

    setProcessing(true)
    try {
      const amount = teacher.price_per_session || (teacher.price_per_minute * 60)
      const platformFee = amount * 0.3 // 30% platform fee
      const teacherEarnings = amount * 0.7 // 70% to teacher

      // Create payment order via API
      const response = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId,
          amount: amount * 100, // Razorpay expects amount in paise
          currency: 'INR',
        }),
      })

      const { orderId, key } = await response.json()

      if (!orderId) throw new Error('Failed to create order')

      // Initialize Razorpay
      const options = {
        key: key || process.env.NEXT_PUBLIC_RAZORPAY_KEY,
        amount: amount * 100,
        currency: 'INR',
        name: 'Mentora',
        description: `Session with ${teacher.full_name} - ${booking.subject}`,
        order_id: orderId,
        handler: async function (response: any) {
          try {
            // Verify payment
            const verifyResponse = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                bookingId,
                amount,
                platformFee,
                teacherEarnings,
              }),
            })

            const result = await verifyResponse.json()

            if (result.success) {
              toast.success('Payment successful!')
              router.push(`/review/${bookingId}`)
            } else {
              throw new Error('Payment verification failed')
            }
          } catch (error: any) {
            console.error('Payment verification error:', error)
            toast.error('Payment verification failed')
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
        },
        theme: {
          color: '#6C63FF',
        },
        modal: {
          ondismiss: function() {
            setProcessing(false)
          },
        },
      }

      const razorpay = new (window as any).Razorpay(options)
      razorpay.open()
    } catch (error: any) {
      console.error('Payment error:', error)
      toast.error(error.message || 'Failed to initiate payment')
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen py-8 px-4">
        <div className="container mx-auto max-w-2xl">
          <ShimmerSkeleton className="h-96 w-full" />
        </div>
      </div>
    )
  }

  if (!booking || !teacher) {
    return null
  }

  const amount = teacher.price_per_session || (teacher.price_per_minute * 60)
  const platformFee = amount * 0.3
  const total = amount

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <div className="min-h-screen py-8 px-4 bg-background">
        <div className="container mx-auto max-w-2xl">
          <FadeIn>
            <GlassCard className="p-8">
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center mx-auto mb-4">
                  <CreditCard className="w-8 h-8 text-white" />
                </div>
                <h1 className="text-3xl font-bold text-text-primary mb-2">
                  Complete Payment
                </h1>
                <p className="text-text-secondary">
                  Secure payment for your session
                </p>
              </div>

              {/* Booking Summary */}
              <div className="mb-8 p-6 rounded-xl bg-primary/5 border border-primary/20">
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Teacher</span>
                    <span className="font-semibold text-text-primary">{teacher.full_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Subject</span>
                    <span className="font-semibold text-text-primary">{booking.subject}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Session Type</span>
                    <span className="font-semibold text-text-primary capitalize">{booking.booking_type}</span>
                  </div>
                  {booking.scheduled_at && (
                    <div className="flex justify-between">
                      <span className="text-text-secondary">Scheduled At</span>
                      <span className="font-semibold text-text-primary">
                        {new Date(booking.scheduled_at).toLocaleString()}
                      </span>
                    </div>
                  )}
                  <div className="border-t border-gray-200 pt-4 mt-4">
                    <div className="flex justify-between mb-2">
                      <span className="text-text-secondary">Session Fee</span>
                      <span className="text-text-primary">₹{amount}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-text-secondary">Platform Fee (30%)</span>
                      <span className="text-text-secondary">₹{platformFee.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between mt-4 pt-4 border-t border-gray-200">
                      <span className="text-lg font-bold text-text-primary">Total</span>
                      <span className="text-2xl font-bold text-primary">₹{total}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Actions */}
              <div className="space-y-4">
                <AnimatedButton
                  variant="primary"
                  size="lg"
                  onClick={handlePayment}
                  loading={processing}
                  disabled={processing}
                  icon={<CreditCard className="w-5 h-5" />}
                  className="w-full"
                >
                  Pay ₹{total}
                </AnimatedButton>
                <AnimatedButton
                  variant="secondary"
                  size="lg"
                  onClick={() => router.back()}
                  icon={<X className="w-5 h-5" />}
                  className="w-full"
                >
                  Cancel
                </AnimatedButton>
              </div>

              <p className="text-xs text-text-secondary text-center mt-6">
                Secure payment powered by Razorpay
              </p>
            </GlassCard>
          </FadeIn>
        </div>
      </div>
    </>
  )
}

