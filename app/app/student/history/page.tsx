'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabaseClient'
import { getCurrentUser } from '@/lib/auth'
import { PremiumButton } from '@/components/ui/PremiumButton'
import { GlassCard } from '@/components/ui/GlassCard'
import { BookOpen, Clock, Star, DollarSign, Video, ArrowRight } from 'lucide-react'

export default function StudentHistoryPage() {
  const router = useRouter()
  const [sessions, setSessions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadSessions()
  }, [])

  const loadSessions = async () => {
    try {
      const { user } = await getCurrentUser()
      if (!user) {
        router.push('/login')
        return
      }

      const { data, error } = await supabase
        .from('sessions')
        .select(`
          *,
          tutor:tutor_id (
            profiles:user_id (
              name,
              avatar
            )
          ),
          ratings (*)
        `)
        .eq('student_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      setSessions(data || [])
    } catch (error) {
      console.error('Error loading sessions:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full"
        />
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="container mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-text-primary mb-2">Session History</h1>
          <p className="text-text-secondary">View all your past learning sessions</p>
        </motion.div>

        {sessions.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <GlassCard className="text-center py-16">
              <BookOpen className="w-20 h-20 text-text-secondary mx-auto mb-6 opacity-50" />
              <h3 className="text-2xl font-bold text-text-primary mb-4">No Sessions Yet</h3>
              <p className="text-text-secondary mb-6">
                Start your learning journey by requesting help from our expert tutors
              </p>
              <Link href="/student/dashboard">
                <PremiumButton size="lg">
                  Request Help Now
                  <ArrowRight className="w-5 h-5 ml-2 inline" />
                </PremiumButton>
              </Link>
            </GlassCard>
          </motion.div>
        ) : (
          <div className="grid gap-6">
            {sessions.map((session, index) => (
              <motion.div
                key={session.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <GlassCard hover>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center">
                          <Video className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-text-primary">{session.subject}</h3>
                          <p className="text-text-secondary">
                            Tutor: {session.tutor?.profiles?.name || 'Unknown'}
                          </p>
                        </div>
                        <span className={`px-4 py-1 rounded-full text-xs font-medium ${
                          session.status === 'completed' 
                            ? 'bg-success/20 text-success' 
                            : session.status === 'in_progress'
                            ? 'bg-primary/20 text-primary'
                            : 'bg-text-secondary/20 text-text-secondary'
                        }`}>
                          {session.status}
                        </span>
                      </div>
                      
                      <div className="flex gap-6 text-sm text-text-secondary mb-4">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          {session.duration ? `${Math.floor(session.duration / 60)} min` : 'N/A'}
                        </div>
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4" />
                          ₹{session.amount}
                        </div>
                        {session.ratings && session.ratings.length > 0 && (
                          <div className="flex items-center gap-2">
                            <Star className="w-4 h-4 fill-accent text-accent" />
                            {session.ratings[0].rating}/5
                          </div>
                        )}
                      </div>

                      {session.session_notes && (
                        <p className="text-text-secondary text-sm italic">
                          "{session.session_notes}"
                        </p>
                      )}
                    </div>
                    
                    <div className="flex gap-2 ml-4">
                      {session.status === 'completed' && !session.ratings && (
                        <Link href={`/session/${session.id}/rate`}>
                          <PremiumButton size="sm" variant="outline">
                            Rate
                          </PremiumButton>
                        </Link>
                      )}
                      {session.room_url && (
                        <Link href={`/session/${session.id}`}>
                          <PremiumButton size="sm">
                            View
                          </PremiumButton>
                        </Link>
                      )}
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
