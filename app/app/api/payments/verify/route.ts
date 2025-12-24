import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { supabase } from '@/lib/supabaseClient'

export async function POST(request: NextRequest) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      bookingId,
      amount,
      platformFee,
      teacherEarnings,
    } = await request.json()

    // Verify signature
    const text = `${razorpay_order_id}|${razorpay_payment_id}`
    const generatedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(text)
      .digest('hex')

    if (generatedSignature !== razorpay_signature) {
      return NextResponse.json(
        { success: false, error: 'Invalid signature' },
        { status: 400 }
      )
    }

    // Get booking details
    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .select('*, teachers(*)')
      .eq('id', bookingId)
      .single()

    if (bookingError || !booking) {
      return NextResponse.json(
        { success: false, error: 'Booking not found' },
        { status: 404 }
      )
    }

    // Create payment record
    const { error: paymentError } = await supabase
      .from('payments')
      .insert({
        booking_id: bookingId,
        student_id: booking.student_id,
        teacher_id: booking.teacher_id,
        amount,
        platform_fee: platformFee,
        teacher_earnings: teacherEarnings,
        payment_method: 'razorpay',
        payment_status: 'completed',
        razorpay_order_id,
        razorpay_payment_id,
      })

    if (paymentError) {
      console.error('Error creating payment:', paymentError)
      return NextResponse.json(
        { success: false, error: 'Failed to record payment' },
        { status: 500 }
      )
    }

    // Update booking status
    await supabase
      .from('bookings')
      .update({ status: 'confirmed' })
      .eq('id', bookingId)

    // Update teacher earnings
    await supabase
      .from('teachers')
      .update({
        total_earnings: (booking.teachers.total_earnings || 0) + teacherEarnings,
        total_sessions: (booking.teachers.total_sessions || 0) + 1,
      })
      .eq('id', booking.teacher_id)

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error verifying payment:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Payment verification failed' },
      { status: 500 }
    )
  }
}

