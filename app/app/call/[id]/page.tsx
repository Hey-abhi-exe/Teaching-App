'use client'

import { useState, useEffect } from 'react'
import { useParams, useSearchParams, useRouter } from 'next/navigation'
import { CallWindow } from '@/components/webrtc/CallWindow'
import { ShimmerSkeleton } from '@/components/ui/skeletons/ShimmerSkeleton'
import { supabase } from '@/lib/supabaseClient'
import { getCurrentUser } from '@/lib/auth'
import toast from 'react-hot-toast'

/**
 * Call Page
 * WebRTC call interface
 */
export default function CallPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const conversationId = params.id as string
  const callType = (searchParams.get('type') || 'voice') as 'voice' | 'video'

  const [otherUser, setOtherUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadOtherUser()
  }, [conversationId])

  const loadOtherUser = async () => {
    setLoading(true)
    try {
      const { user: currentUser } = await getCurrentUser()
      if (!currentUser) {
        router.push('/login')
        return
      }

      // Load conversation
      const { data: conversation, error: convError } = await supabase
        .from('conversations')
        .select('*')
        .eq('id', conversationId)
        .single()

      if (convError) throw convError

      // Determine other user
      const otherUserId = conversation.student_id === currentUser.id
        ? conversation.teacher_id
        : conversation.student_id

      // Load other user profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', otherUserId)
        .single()

      if (profileError) throw profileError

      setOtherUser({
        id: otherUserId,
        name: profile.name || 'User',
        avatar: profile.avatar_url,
      })
    } catch (error: any) {
      console.error('Error loading call data:', error)
      toast.error('Failed to load call')
      router.push('/')
    } finally {
      setLoading(false)
    }
  }

  const handleEndCall = () => {
    router.push(`/chat/${conversationId}`)
  }

  if (loading || !otherUser) {
    return (
      <div className="fixed inset-0 z-50 bg-background flex items-center justify-center">
        <ShimmerSkeleton className="w-96 h-96" />
      </div>
    )
  }

  return (
    <CallWindow
      conversationId={conversationId}
      callType={callType}
      otherUser={otherUser}
      onEndCall={handleEndCall}
    />
  )
}

