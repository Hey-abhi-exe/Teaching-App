import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseClient'

// Create session request
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { studentId, subject, doubt, doubtImage, urgency, estimatedDuration } = body

    // Create request
    const { data, error } = await supabaseAdmin
      .from('session_requests')
      .insert({
        student_id: studentId,
        subject,
        doubt,
        doubt_image: doubtImage,
        urgency: urgency || 'normal',
        estimated_duration: estimatedDuration,
        status: 'pending',
        expiry_time: new Date(Date.now() + 600000).toISOString() // 10 minutes
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    // Trigger matching (simple - just query and assign)
    const matchingResponse = await fetch(`${request.nextUrl.origin}/api/matching`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestId: data.id })
    })

    const matchingResult = await matchingResponse.json()

    return NextResponse.json({
      success: true,
      request: data,
      matching: matchingResult
    })

  } catch (error) {
    console.error('Create request error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Get requests for user
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const role = searchParams.get('role') // 'student' or 'tutor'

    if (!userId || !role) {
      return NextResponse.json({ error: 'Missing parameters' }, { status: 400 })
    }

    let query = supabaseAdmin
      .from('session_requests')
      .select('*')
      .order('created_at', { ascending: false })

    if (role === 'student') {
      query = query.eq('student_id', userId)
    } else if (role === 'tutor') {
      query = query.eq('matched_tutor_id', userId).in('status', ['matched', 'accepted'])
    }

    const { data, error } = await query

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ success: true, data })

  } catch (error) {
    console.error('Get requests error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

