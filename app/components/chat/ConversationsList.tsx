'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { MessageCircle, Search } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { PremiumInput } from '@/components/ui/PremiumInput'
import { ShimmerSkeleton } from '@/components/ui/skeletons/ShimmerSkeleton'
import { supabase } from '@/lib/supabaseClient'
import { getCurrentUser } from '@/lib/auth'
import { FadeIn } from '@/components/animations/MotionProvider'

/**
 * Conversations List Component
 * Shows all chat conversations
 */
export function ConversationsList() {
  const router = useRouter()
  const [conversations, setConversations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    loadUser()
    loadConversations()
    subscribeToConversations()
  }, [])

  const loadUser = async () => {
    const { user } = await getCurrentUser()
    setUser(user)
  }

  const loadConversations = async () => {
    if (!user) return

    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('conversations')
        .select(`
          *,
          student:profiles!conversations_student_id_fkey(*),
          teacher:profiles!conversations_teacher_id_fkey(*)
        `)
        .or(`student_id.eq.${user.id},teacher_id.eq.${user.id}`)
        .order('last_message_at', { ascending: false, nullsFirst: false })

      if (error) throw error

      // Format conversations with other user info
      const formatted = (data || []).map(conv => {
        const otherUser = conv.student_id === user.id ? conv.teacher : conv.student
        const unreadCount = conv.student_id === user.id 
          ? conv.unread_count_student 
          : conv.unread_count_teacher

        return {
          ...conv,
          otherUser,
          unreadCount,
        }
      })

      setConversations(formatted)
    } catch (error: any) {
      console.error('Error loading conversations:', error)
    } finally {
      setLoading(false)
    }
  }

  const subscribeToConversations = () => {
    if (!user) return

    const channel = supabase
      .channel('conversations-updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'conversations',
          filter: `student_id=eq.${user.id}`,
        },
        () => loadConversations()
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'conversations',
          filter: `teacher_id=eq.${user.id}`,
        },
        () => loadConversations()
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }

  const filteredConversations = conversations.filter(conv =>
    conv.otherUser?.name?.toLowerCase().includes(search.toLowerCase()) ||
    conv.last_message_text?.toLowerCase().includes(search.toLowerCase())
  )

  const formatTime = (date: string) => {
    if (!date) return ''
    const msgDate = new Date(date)
    const now = new Date()
    const diff = now.getTime() - msgDate.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    if (days === 0) {
      return msgDate.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      })
    } else if (days === 1) {
      return 'Yesterday'
    } else if (days < 7) {
      return msgDate.toLocaleDateString('en-US', { weekday: 'short' })
    } else {
      return msgDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    }
  }

  return (
    <GlassCard className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-text-primary mb-4 flex items-center gap-2">
          <MessageCircle className="w-6 h-6 text-primary" />
          Messages
        </h2>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl glass border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary text-text-primary"
          />
        </div>
      </div>

      <div className="space-y-2 max-h-[600px] overflow-y-auto">
        {loading ? (
          [1, 2, 3, 4, 5].map(i => (
            <ShimmerSkeleton key={i} className="h-20 w-full mb-2" />
          ))
        ) : filteredConversations.length === 0 ? (
          <div className="text-center text-text-secondary py-8">
            {search ? 'No conversations found' : 'No conversations yet'}
          </div>
        ) : (
          filteredConversations.map((conv, i) => (
            <motion.button
              key={conv.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => router.push(`/chat/${conv.id}`)}
              className="w-full p-4 rounded-xl glass hover:glass-strong transition-all text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center overflow-hidden flex-shrink-0">
                  {conv.otherUser?.avatar_url ? (
                    <img
                      src={conv.otherUser.avatar_url}
                      alt={conv.otherUser.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-white font-bold">
                      {conv.otherUser?.name?.charAt(0) || 'U'}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="font-semibold text-text-primary truncate">
                      {conv.otherUser?.name || 'Unknown User'}
                    </div>
                    {conv.last_message_at && (
                      <span className="text-xs text-text-secondary flex-shrink-0 ml-2">
                        {formatTime(conv.last_message_at)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-text-secondary truncate">
                      {conv.last_message_text || 'No messages yet'}
                    </p>
                    {conv.unreadCount > 0 && (
                      <span className="w-5 h-5 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center flex-shrink-0 ml-2">
                        {conv.unreadCount > 9 ? '9+' : conv.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </motion.button>
          ))
        )}
      </div>
    </GlassCard>
  )
}

