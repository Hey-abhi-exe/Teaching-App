import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseClient'
import Razorpay from 'razorpay'

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
})

// Create payment order
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { sessionId } = body

    // Get session
    const { data: session, error: sessionError } = await supabaseAdmin
      .from('sessions')
      .select('*')
      .eq('id', sessionId)
      .single()

    if (sessionError || !session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 })
    }

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount: Math.round(Number(session.amount) * 100), // Convert to paise
      currency: 'INR',
      receipt: `session_${sessionId}`,
      notes: {
        sessionId,
        studentId: session.student_id,
        tutorId: session.tutor_id,
      },
    })

    // Create payment record
    const { data: payment, error: paymentError } = await supabaseAdmin
      .from('payments')
      .insert({
        session_id: sessionId,
        student_id: session.student_id,
        tutor_id: session.tutor_id,
        amount: session.amount,
        platform_fee: session.platform_fee,
        tutor_earning: session.tutor_earning,
        status: 'authorized',
        razorpay_order_id: order.id,
        is_pre_authorized: true,
        authorized_at: new Date().toISOString()
      })
      .select()
      .single()

    if (paymentError) {
      return NextResponse.json({ error: paymentError.message }, { status: 400 })
    }

    return NextResponse.json({
      success: true,
      payment,
      razorpayOrderId: order.id,
      amount: order.amount / 100
    })

  } catch (error) {
    console.error('Payment error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Capture payment after session
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { sessionId, razorpayPaymentId, razorpaySignature } = body

    // Get payment
    const { data: payment, error: paymentError } = await supabaseAdmin
      .from('payments')
      .select('*, sessions(*)')
      .eq('session_id', sessionId)
      .single()

    if (paymentError || !payment) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
    }

    // Update payment
    await supabaseAdmin
      .from('payments')
      .update({
        status: 'captured',
        razorpay_payment_id: razorpayPaymentId,
        razorpay_signature: razorpaySignature,
        captured_at: new Date().toISOString()
      })
      .eq('id', payment.id)

    // Update session
    await supabaseAdmin
      .from('sessions')
      .update({ payment_status: 'paid' })
      .eq('id', sessionId)

    // Credit tutor wallet
    const { data: tutorWallet } = await supabaseAdmin
      .from('wallets')
      .select('id, balance')
      .eq('user_id', payment.tutor_id)
      .single()

    if (tutorWallet) {
      await supabaseAdmin
        .from('wallets')
        .update({
          balance: Number(tutorWallet.balance) + Number(payment.tutor_earning),
          total_earned: Number(tutorWallet.total_earned || 0) + Number(payment.tutor_earning)
        })
        .eq('id', tutorWallet.id)

      // Create transaction
      await supabaseAdmin
        .from('transactions')
        .insert({
          wallet_id: tutorWallet.id,
          type: 'credit',
          amount: payment.tutor_earning,
          status: 'completed',
          description: 'Earning from session',
          reference_id: sessionId,
          reference_type: 'session',
          completed_at: new Date().toISOString()
        })
    }

    return NextResponse.json({
      success: true,
      message: 'Payment captured successfully'
    })

  } catch (error) {
    console.error('Capture payment error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

