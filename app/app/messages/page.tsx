'use client'

import { ConversationsList } from '@/components/chat/ConversationsList'
import { FadeIn } from '@/components/animations/MotionProvider'

/**
 * Messages Page
 * Shows all conversations
 */
export default function MessagesPage() {
  return (
    <div className="min-h-screen py-8 px-4 bg-background">
      <div className="container mx-auto max-w-4xl">
        <FadeIn>
          <ConversationsList />
        </FadeIn>
      </div>
    </div>
  )
}

