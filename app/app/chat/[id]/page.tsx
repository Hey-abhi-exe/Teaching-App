'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ChatWindow } from '@/components/chat/ChatWindow'
import { ShimmerSkeleton } from '@/components/ui/skeletons/ShimmerSkeleton'
import { supabase } from '@/lib/supabaseClient'
import { getCurrentUser } from '@/lib/auth'
import { FadeIn } from '@/components/animations/MotionProvider'
import toast from 'react-hot-toast'

/**
 * Chat Page
 * Full-page chat interface
 */
export default function ChatPage() {
  const params = useParams()
  const router = useRouter()
  const conversationId = params.id as string

  const [conversation, setConversation] = useState<any>(null)
  const [otherUser, setOtherUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    loadData()
  }, [conversationId])

  const loadData = async () => {
    setLoading(true)
    try {
      const { user: currentUser } = await getCurrentUser()
      if (!currentUser) {
        router.push('/login')
        return
      }
      setUser(currentUser)

      // Load conversation
      const { data: convData, error: convError } = await supabase
        .from('conversations')
        .select('*')
        .eq('id', conversationId)
        .single()

      if (convError) throw convError
      setConversation(convData)

      // Determine other user
      const otherUserId = convData.student_id === currentUser.id 
        ? convData.teacher_id 
        : convData.student_id

      // Load other user profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', otherUserId)
        .single()

      if (profileError) throw profileError

      // Load teacher data if other user is teacher
      const { data: teacherData } = await supabase
        .from('teachers')
        .select('is_online')
        .eq('user_id', otherUserId)
        .single()

      setOtherUser({
        id: otherUserId,
        name: profileData.name || 'User',
        avatar: profileData.avatar_url,
        is_online: teacherData?.is_online || false,
      })
    } catch (error: any) {
      console.error('Error loading chat:', error)
      toast.error('Failed to load chat')
      router.push('/')
    } finally {
      setLoading(false)
    }
  }

  const handleCall = (type: 'voice' | 'video') => {
    router.push(`/call/${conversationId}?type=${type}`)
  }

  if (loading) {
    return (
      <div className="min-h-screen py-8 px-4">
        <div className="container mx-auto max-w-4xl">
          <ShimmerSkeleton className="h-[600px] w-full" />
        </div>
      </div>
    )
  }

  if (!conversation || !otherUser) {
    return (
      <div className="min-h-screen py-8 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center text-text-secondary">Conversation not found</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8 px-4 bg-background">
      <div className="container mx-auto max-w-4xl">
        <FadeIn>
          <ChatWindow
            conversationId={conversationId}
            otherUser={otherUser}
            onCall={handleCall}
          />
        </FadeIn>
      </div>
    </div>
  )
}

