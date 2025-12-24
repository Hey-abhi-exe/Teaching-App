'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Phone, Video, PhoneOff, Mic, MicOff, VideoOff, VideoIcon } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { AnimatedButton } from '@/components/ui/buttons/AnimatedButton'
import { FadeIn } from '@/components/animations/MotionProvider'
import { supabase } from '@/lib/supabaseClient'
import { getCurrentUser } from '@/lib/auth'
import toast from 'react-hot-toast'

interface CallWindowProps {
  conversationId: string
  callType: 'voice' | 'video'
  otherUser: {
    id: string
    name: string
    avatar?: string
  }
  onEndCall: () => void
}

/**
 * WebRTC Call Window Component
 * Handles voice and video calls with Google STUN
 */
export function CallWindow({ conversationId, callType, otherUser, onEndCall }: CallWindowProps) {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null)
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [isVideoOff, setIsVideoOff] = useState(false)
  const [callStatus, setCallStatus] = useState<'connecting' | 'ringing' | 'active' | 'ended'>('connecting')

  const localVideoRef = useRef<HTMLVideoElement>(null)
  const remoteVideoRef = useRef<HTMLVideoElement>(null)
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null)
  const [user, setUser] = useState<any>(null)

  // Google STUN servers
  const iceServers = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' },
    ],
  }

  useEffect(() => {
    initializeCall()
    return () => {
      cleanup()
    }
  }, [])

  useEffect(() => {
    if (localStream && localVideoRef.current) {
      localVideoRef.current.srcObject = localStream
    }
  }, [localStream])

  useEffect(() => {
    if (remoteStream && remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = remoteStream
    }
  }, [remoteStream])

  const initializeCall = async () => {
    try {
      const { user: currentUser } = await getCurrentUser()
      if (!currentUser) {
        toast.error('Please login')
        onEndCall()
        return
      }
      setUser(currentUser)

      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia({
        video: callType === 'video',
        audio: true,
      })
      setLocalStream(stream)

      // Create peer connection
      const pc = new RTCPeerConnection(iceServers)
      peerConnectionRef.current = pc

      // Add local tracks
      stream.getTracks().forEach(track => {
        pc.addTrack(track, stream)
      })

      // Handle remote stream
      pc.ontrack = (event) => {
        setRemoteStream(event.streams[0])
        setIsConnected(true)
        setCallStatus('active')
      }

      // Handle ICE candidates
      pc.onicecandidate = async (event) => {
        if (event.candidate) {
          // Send ICE candidate via Supabase
          await supabase
            .from('call_sessions')
            .update({
              ice_candidates: event.candidate,
            })
            .eq('conversation_id', conversationId)
        }
      }

      // Create offer
      const offer = await pc.createOffer()
      await pc.setLocalDescription(offer)

      // Save offer to database
      const { error } = await supabase
        .from('call_sessions')
        .insert({
          student_id: currentUser.id,
          teacher_id: otherUser.id,
          call_type: callType,
          status: 'ringing',
          student_offer: JSON.stringify(offer),
        })

      if (error) throw error

      setCallStatus('ringing')

      // Subscribe to answer
      subscribeToCallUpdates(pc, currentUser.id)
    } catch (error: any) {
      console.error('Error initializing call:', error)
      toast.error('Failed to start call')
      onEndCall()
    }
  }

  const subscribeToCallUpdates = (pc: RTCPeerConnection, userId: string) => {
    const channel = supabase
      .channel(`call:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'call_sessions',
          filter: `conversation_id=eq.${conversationId}`,
        },
        async (payload) => {
          const session = payload.new as any

          // Handle answer
          if (session.teacher_answer && !pc.remoteDescription) {
            const answer = JSON.parse(session.teacher_answer)
            await pc.setRemoteDescription(new RTCSessionDescription(answer))
          }

          // Handle ICE candidates
          if (session.ice_candidates) {
            try {
              await pc.addIceCandidate(new RTCIceCandidate(session.ice_candidates))
            } catch (e) {
              console.error('Error adding ICE candidate:', e)
            }
          }

          // Handle status
          if (session.status === 'ended') {
            onEndCall()
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }

  const toggleMute = () => {
    if (localStream) {
      localStream.getAudioTracks().forEach(track => {
        track.enabled = isMuted
      })
      setIsMuted(!isMuted)
    }
  }

  const toggleVideo = () => {
    if (localStream) {
      localStream.getVideoTracks().forEach(track => {
        track.enabled = isVideoOff
      })
      setIsVideoOff(!isVideoOff)
    }
  }

  const handleEndCall = async () => {
    try {
      if (peerConnectionRef.current) {
        peerConnectionRef.current.close()
      }
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop())
      }

      // Update call session
      await supabase
        .from('call_sessions')
        .update({
          status: 'ended',
          ended_at: new Date().toISOString(),
        })
        .eq('conversation_id', conversationId)

      onEndCall()
    } catch (error: any) {
      console.error('Error ending call:', error)
    }
  }

  const cleanup = () => {
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop())
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close()
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-background flex items-center justify-center">
      <FadeIn>
        <GlassCard className="w-full h-full max-w-6xl max-h-[90vh] flex flex-col">
          {/* Remote Video/Audio */}
          <div className="flex-1 relative bg-gray-900 rounded-t-3xl overflow-hidden">
            {callType === 'video' ? (
              <>
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
                {!isConnected && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-24 h-24 rounded-full bg-gradient-primary flex items-center justify-center mx-auto mb-4 animate-pulse">
                        <Phone className="w-12 h-12 text-white" />
                      </div>
                      <p className="text-white text-xl font-semibold">
                        {callStatus === 'ringing' ? 'Ringing...' : 'Connecting...'}
                      </p>
                      <p className="text-white/70 mt-2">{otherUser.name}</p>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-center">
                  <div className="w-32 h-32 rounded-full bg-gradient-primary flex items-center justify-center mx-auto mb-6">
                    {otherUser.avatar ? (
                      <img
                        src={otherUser.avatar}
                        alt={otherUser.name}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <span className="text-4xl font-bold text-white">
                        {otherUser.name.charAt(0)}
                      </span>
                    )}
                  </div>
                  <p className="text-white text-2xl font-semibold mb-2">{otherUser.name}</p>
                  <p className="text-white/70">
                    {callStatus === 'ringing' ? 'Ringing...' : callStatus === 'active' ? 'In Call' : 'Connecting...'}
                  </p>
                </div>
              </div>
            )}

            {/* Local Video (Picture in Picture) */}
            {callType === 'video' && localStream && (
              <div className="absolute bottom-4 right-4 w-48 h-36 rounded-xl overflow-hidden glass border-2 border-white">
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="p-6 bg-background border-t border-gray-200">
            <div className="flex items-center justify-center gap-4">
              <AnimatedButton
                variant="secondary"
                size="lg"
                onClick={toggleMute}
                icon={isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              >
                {isMuted ? 'Unmute' : 'Mute'}
              </AnimatedButton>

              {callType === 'video' && (
                <AnimatedButton
                  variant="secondary"
                  size="lg"
                  onClick={toggleVideo}
                  icon={isVideoOff ? <VideoOff className="w-5 h-5" /> : <VideoIcon className="w-5 h-5" />}
                >
                  {isVideoOff ? 'Camera On' : 'Camera Off'}
                </AnimatedButton>
              )}

              <AnimatedButton
                variant="secondary"
                size="lg"
                onClick={handleEndCall}
                icon={<PhoneOff className="w-5 h-5" />}
                className="bg-red-500 hover:bg-red-600 text-white"
              >
                End Call
              </AnimatedButton>
            </div>
          </div>
        </GlassCard>
      </FadeIn>
    </div>
  )
}

