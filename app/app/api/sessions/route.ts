import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseClient'

// Create session from accepted request
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { requestId } = body

    // Get the request
    const { data: sessionRequest, error: reqError } = await supabaseAdmin
      .from('session_requests')
      .select('*, tutors(*, profiles:user_id(*))')
      .eq('id', requestId)
      .single()

    if (reqError || !sessionRequest) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 })
    }

    if (sessionRequest.status !== 'accepted') {
      return NextResponse.json({ error: 'Request not accepted' }, { status: 400 })
    }

    // Calculate amount
    const tutor = sessionRequest.tutors
    const estimatedMinutes = sessionRequest.estimated_duration || 30
    const hourlyRate = Number(tutor.hourly_rate)
    const amount = (hourlyRate / 60) * estimatedMinutes
    const platformFee = amount * 0.3
    const tutorEarning = amount * 0.7

    // Generate room ID (Daily.co will be integrated here)
    const roomId = `room_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const roomUrl = `https://your-domain.daily.co/${roomId}`

    // Create session
    const { data: session, error: sessionError } = await supabaseAdmin
      .from('sessions')
      .insert({
        request_id: requestId,
        student_id: sessionRequest.student_id,
        tutor_id: tutor.user_id,
        subject: sessionRequest.subject,
        status: 'scheduled',
        room_id: roomId,
        room_url: roomUrl,
        amount,
        platform_fee: platformFee,
        tutor_earning: tutorEarning,
        payment_status: 'pending'
      })
      .select()
      .single()

    if (sessionError) {
      return NextResponse.json({ error: sessionError.message }, { status: 400 })
    }

    // Update request
    await supabaseAdmin
      .from('session_requests')
      .update({ 
        session_id: session.id,
        status: 'in_progress'
      })
      .eq('id', requestId)

    return NextResponse.json({
      success: true,
      session
    })

  } catch (error) {
    console.error('Create session error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

