'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'
import { Button } from '@/components/ui/Button'
import toast from 'react-hot-toast'
import { Video, Mic, MicOff, VideoOff, PhoneOff } from 'lucide-react'

export default function SessionPage() {
  const router = useRouter()
  const params = useParams()
  const sessionId = params.id as string
  const [session, setSession] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [videoEnabled, setVideoEnabled] = useState(true)
  const [audioEnabled, setAudioEnabled] = useState(true)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [dailyRoom, setDailyRoom] = useState<any>(null)

  useEffect(() => {
    loadSession()
    return () => {
      if (dailyRoom) {
        dailyRoom.leave()
      }
    }
  }, [sessionId])

  const loadSession = async () => {
    try {
      const { data, error } = await supabase
        .from('sessions')
        .select(`
          *,
          student:student_id (profiles:user_id (name, avatar)),
          tutor:tutor_id (profiles:user_id (name, avatar))
        `)
        .eq('id', sessionId)
        .single()

      if (error) throw error
      setSession(data)

      // Initialize Daily.co if room URL exists
      if (data.room_url) {
        initializeDailyRoom(data.room_url)
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to load session')
      router.push('/')
    } finally {
      setLoading(false)
    }
  }

  const initializeDailyRoom = async (roomUrl: string) => {
    try {
      // Daily.co integration
      // Note: You need to install @daily-co/daily-js
      // npm install @daily-co/daily-js
      
      // For now, we'll use a placeholder
      // Replace this with actual Daily.co integration
      toast.success('Video room initialized')
      
      // Example Daily.co code (uncomment when package is installed):
      /*
      const DailyIframe = (await import('@daily-co/daily-js')).default
      const callFrame = DailyIframe.createFrame(videoRef.current, {
        showLeaveButton: true,
        iframeStyle: {
          position: 'absolute',
          width: '100%',
          height: '100%',
          border: '0',
        },
      })
      
      await callFrame.join({ url: roomUrl })
      setDailyRoom(callFrame)
      */
    } catch (error: any) {
      toast.error('Failed to initialize video room')
      console.error('Daily.co error:', error)
    }
  }

  const startSession = async () => {
    try {
      const { error } = await supabase
        .from('sessions')
        .update({
          status: 'in_progress',
          started_at: new Date().toISOString()
        })
        .eq('id', sessionId)

      if (error) throw error
      toast.success('Session started!')
      loadSession()
    } catch (error: any) {
      toast.error(error.message || 'Failed to start session')
    }
  }

  const endSession = async () => {
    try {
      const startedAt = session.started_at ? new Date(session.started_at) : new Date()
      const endedAt = new Date()
      const duration = Math.floor((endedAt.getTime() - startedAt.getTime()) / 1000)

      const { error } = await supabase
        .from('sessions')
        .update({
          status: 'completed',
          ended_at: endedAt.toISOString(),
          duration
        })
        .eq('id', sessionId)

      if (error) throw error

      // Process payment
      await fetch('/api/payments', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId })
      })

      toast.success('Session ended!')
      router.push('/student/dashboard')
    } catch (error: any) {
      toast.error(error.message || 'Failed to end session')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading session...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Video Container */}
      <div className="relative w-full h-screen">
        <div 
          ref={videoRef}
          className="w-full h-full bg-gray-800"
          id="video-container"
        >
          {/* Daily.co iframe will be injected here */}
          <div className="flex items-center justify-center h-full text-white">
            <div className="text-center">
              <Video className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p>Video room: {session.room_url}</p>
              <p className="text-sm text-gray-400 mt-2">
                Daily.co integration pending. Install @daily-co/daily-js
              </p>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-75 p-4">
          <div className="container mx-auto flex justify-between items-center">
            <div className="flex gap-4">
              <Button
                variant={videoEnabled ? 'primary' : 'secondary'}
                onClick={() => setVideoEnabled(!videoEnabled)}
              >
                {videoEnabled ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
              </Button>
              <Button
                variant={audioEnabled ? 'primary' : 'secondary'}
                onClick={() => setAudioEnabled(!audioEnabled)}
              >
                {audioEnabled ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
              </Button>
            </div>
            
            <div className="flex gap-4">
              {session.status === 'scheduled' && (
                <Button onClick={startSession}>
                  Start Session
                </Button>
              )}
              {session.status === 'in_progress' && (
                <Button variant="outline" onClick={endSession}>
                  <PhoneOff className="w-5 h-5 mr-2" />
                  End Session
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Session Info */}
        <div className="absolute top-4 left-4 bg-black bg-opacity-75 text-white p-4 rounded-lg">
          <p className="font-bold">
            {session.student?.profiles?.name} ↔ {session.tutor?.profiles?.name}
          </p>
          <p className="text-sm text-gray-300">Subject: {session.subject}</p>
        </div>
      </div>
    </div>
  )
}

