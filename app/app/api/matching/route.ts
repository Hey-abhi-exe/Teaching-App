import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseClient'
// Note: Using anon key - RLS policies must be configured correctly

// Simple matching logic - no Redis, no queues
export async function POST(request: NextRequest) {
  try {
    const { requestId } = await request.json()

    // Get the session request
    const { data: sessionRequest, error: reqError } = await supabaseAdmin
      .from('session_requests')
      .select('*')
      .eq('id', requestId)
      .single()

    if (reqError || !sessionRequest) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 })
    }

    if (sessionRequest.status !== 'pending') {
      return NextResponse.json({ error: 'Request already processed' }, { status: 400 })
    }

    // Find available tutors matching the subject
    const { data: tutors, error: tutorsError } = await supabaseAdmin
      .from('tutors')
      .select(`
        *,
        profiles:user_id (
          id,
          name,
          avatar,
          email
        )
      `)
      .eq('availability_status', true)
      .eq('status', 'verified')
      .contains('subjects', [sessionRequest.subject])
      .order('rating', { ascending: false, nullsFirst: false })
      .order('response_time', { ascending: true, nullsFirst: true })
      .limit(1)

    if (tutorsError || !tutors || tutors.length === 0) {
      // No tutor available
      await supabaseAdmin
        .from('session_requests')
        .update({ status: 'expired' })
        .eq('id', requestId)

      return NextResponse.json({ 
        success: false, 
        message: 'No tutors available at the moment' 
      })
    }

    const matchedTutor = tutors[0]

    // Update request with matched tutor
    const { data: updatedRequest, error: updateError } = await supabaseAdmin
      .from('session_requests')
      .update({
        matched_tutor_id: matchedTutor.id,
        matched_at: new Date().toISOString(),
        status: 'matched',
        expiry_time: new Date(Date.now() + 30000).toISOString() // 30 seconds
      })
      .eq('id', requestId)
      .select()
      .single()

    if (updateError) {
      return NextResponse.json({ error: 'Failed to match tutor' }, { status: 500 })
    }

    // Create notification for tutor
    await supabaseAdmin
      .from('notifications')
      .insert({
        user_id: matchedTutor.user_id,
        type: 'session_request',
        title: 'New Session Request',
        message: `You have a new session request for ${sessionRequest.subject}`,
        data: { requestId, studentId: sessionRequest.student_id }
      })

    return NextResponse.json({
      success: true,
      data: updatedRequest,
      tutor: matchedTutor
    })

  } catch (error) {
    console.error('Matching error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

