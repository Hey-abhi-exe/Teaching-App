'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/Button'
import toast from 'react-hot-toast'

// Razorpay Checkout Component
// NOTE: Setup this LAST after core features are working
// Install: npm install razorpay (already in package.json)

interface RazorpayCheckoutProps {
  sessionId: string
  amount: number
  onSuccess: () => void
  onError: (error: string) => void
}

export function RazorpayCheckout({ sessionId, amount, onSuccess, onError }: RazorpayCheckoutProps) {
  useEffect(() => {
    // Load Razorpay script
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    document.body.appendChild(script)

    return () => {
      document.body.removeChild(script)
    }
  }, [])

  const handlePayment = async () => {
    try {
      // Create payment order
      const response = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId })
      })

      const data = await response.json()
      if (!data.success) throw new Error(data.error)

      // Initialize Razorpay
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '',
        amount: data.amount * 100, // Convert to paise
        currency: 'INR',
        name: 'Mentora',
        description: `Payment for session ${sessionId}`,
        order_id: data.razorpayOrderId,
        handler: async function(response: any) {
          try {
            // Verify payment
            const verifyResponse = await fetch('/api/payments', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                sessionId,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature
              })
            })

            const verifyData = await verifyResponse.json()
            if (verifyData.success) {
              toast.success('Payment successful!')
              onSuccess()
            } else {
              throw new Error('Payment verification failed')
            }
          } catch (error: any) {
            toast.error(error.message || 'Payment verification failed')
            onError(error.message)
          }
        },
        prefill: {
          name: 'Student',
          email: 'student@example.com'
        },
        theme: {
          color: '#0ea5e9'
        }
      }

      // @ts-ignore - Razorpay types
      const razorpay = new window.Razorpay(options)
      razorpay.open()
    } catch (error: any) {
      toast.error(error.message || 'Payment initialization failed')
      onError(error.message)
    }
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-bold mb-4">Complete Payment</h3>
      <p className="text-gray-600 mb-4">Amount: ₹{amount}</p>
      <Button onClick={handlePayment} className="w-full">
        Pay with Razorpay
      </Button>
      <p className="text-xs text-gray-400 mt-2 text-center">
        Razorpay integration - Setup this last
      </p>
    </div>
  )
}

