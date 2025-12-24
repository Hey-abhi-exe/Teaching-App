'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Paperclip, Smile, X, Phone, Video, MoreVertical } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { AnimatedButton } from '@/components/ui/buttons/AnimatedButton'
import { supabase } from '@/lib/supabaseClient'
import { getCurrentUser } from '@/lib/auth'
import { FadeIn } from '@/components/animations/MotionProvider'
import toast from 'react-hot-toast'

interface ChatWindowProps {
  conversationId: string
  otherUser: {
    id: string
    name: string
    avatar?: string
    is_online?: boolean
  }
  onClose?: () => void
  onCall?: (type: 'voice' | 'video') => void
}

/**
 * Chat Window Component
 * Real-time chat with Supabase Realtime
 */
export function ChatWindow({ conversationId, otherUser, onClose, onCall }: ChatWindowProps) {
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [typing, setTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const typingTimeoutRef = useRef<NodeJS.Timeout>()
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    loadUser()
    loadMessages()
    subscribeToMessages()
    subscribeToTyping()
  }, [conversationId])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const loadUser = async () => {
    const { user } = await getCurrentUser()
    setUser(user)
  }

  const loadMessages = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*, profiles:sender_id(*)')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true })

      if (error) throw error
      setMessages(data || [])
    } catch (error: any) {
      console.error('Error loading messages:', error)
      toast.error('Failed to load messages')
    } finally {
      setLoading(false)
    }
  }

  const subscribeToMessages = () => {
    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        async (payload) => {
          // Fetch the new message with profile
          const { data } = await supabase
            .from('messages')
            .select('*, profiles:sender_id(*)')
            .eq('id', payload.new.id)
            .single()

          if (data) {
            setMessages(prev => [...prev, data])
            // Mark as read if it's for current user
            if (data.receiver_id === user?.id) {
              await supabase
                .from('messages')
                .update({ is_read: true, read_at: new Date().toISOString() })
                .eq('id', data.id)
            }
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }

  const subscribeToTyping = () => {
    const channel = supabase
      .channel(`typing:${conversationId}`)
      .on('broadcast', { event: 'typing' }, ({ payload }) => {
        if (payload.userId !== user?.id) {
          setTyping(true)
          setTimeout(() => setTyping(false), 3000)
        }
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !user) return

    setSending(true)
    try {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          conversation_id: conversationId,
          sender_id: user.id,
          receiver_id: otherUser.id,
          content: newMessage.trim(),
          message_type: 'text',
        })
        .select()
        .single()

      if (error) throw error

      setNewMessage('')
      // Message will be added via realtime subscription
    } catch (error: any) {
      console.error('Error sending message:', error)
      toast.error('Failed to send message')
    } finally {
      setSending(false)
    }
  }

  const handleTyping = () => {
    if (!user) return

    // Broadcast typing indicator
    supabase.channel(`typing:${conversationId}`).send({
      type: 'broadcast',
      event: 'typing',
      payload: { userId: user.id },
    })

    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const formatTime = (date: string) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    })
  }

  return (
    <GlassCard className="flex flex-col h-[600px] max-h-[80vh]">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center overflow-hidden">
              {otherUser.avatar ? (
                <img src={otherUser.avatar} alt={otherUser.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-white font-bold">{otherUser.name.charAt(0)}</span>
              )}
            </div>
            {otherUser.is_online && (
              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-secondary rounded-full border-2 border-white" />
            )}
          </div>
          <div>
            <div className="font-semibold text-text-primary">{otherUser.name}</div>
            {typing && (
              <div className="text-xs text-text-secondary">typing...</div>
            )}
            {!typing && otherUser.is_online && (
              <div className="text-xs text-secondary">Online</div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {onCall && (
            <>
              <button
                onClick={() => onCall('voice')}
                className="p-2 rounded-lg glass hover:glass-strong transition-all"
              >
                <Phone className="w-5 h-5 text-text-primary" />
              </button>
              <button
                onClick={() => onCall('video')}
                className="p-2 rounded-lg glass hover:glass-strong transition-all"
              >
                <Video className="w-5 h-5 text-text-primary" />
              </button>
            </>
          )}
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5 text-text-secondary" />
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading ? (
          <div className="text-center text-text-secondary">Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="text-center text-text-secondary py-8">
            No messages yet. Start the conversation!
          </div>
        ) : (
          messages.map((message) => {
            const isOwn = message.sender_id === user?.id
            return (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[70%] ${isOwn ? 'order-2' : 'order-1'}`}>
                  <div
                    className={`px-4 py-2 rounded-2xl ${
                      isOwn
                        ? 'bg-gradient-primary text-white rounded-br-sm'
                        : 'glass text-text-primary rounded-bl-sm'
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                    <p className={`text-xs mt-1 ${isOwn ? 'text-white/70' : 'text-text-secondary'}`}>
                      {formatTime(message.created_at)}
                    </p>
                  </div>
                </div>
              </motion.div>
            )
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => {
              setNewMessage(e.target.value)
              handleTyping()
            }}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2 rounded-xl glass border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary text-text-primary"
            disabled={sending}
          />
          <AnimatedButton
            type="submit"
            variant="primary"
            size="sm"
            disabled={!newMessage.trim() || sending}
            loading={sending}
            icon={<Send className="w-4 h-4" />}
          >
            Send
          </AnimatedButton>
        </div>
      </form>
    </GlassCard>
  )
}

