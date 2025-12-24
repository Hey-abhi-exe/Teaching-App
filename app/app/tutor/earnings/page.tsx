'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabaseClient'
import { getCurrentUser } from '@/lib/auth'
import { PremiumButton } from '@/components/ui/PremiumButton'
import { GlassCard } from '@/components/ui/GlassCard'
import { StatsCard } from '@/components/ui/StatsCard'
import toast from 'react-hot-toast'
import { DollarSign, TrendingUp, Wallet, Download, CreditCard, ArrowUpRight } from 'lucide-react'

export default function TutorEarningsPage() {
  const router = useRouter()
  const [tutor, setTutor] = useState<any>(null)
  const [wallet, setWallet] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadEarnings()
  }, [])

  const loadEarnings = async () => {
    try {
      const { user } = await getCurrentUser()
      if (!user) {
        router.push('/login')
        return
      }

      const { data: tutorData } = await supabase
        .from('tutors')
        .select('*')
        .eq('user_id', user.id)
        .single()

      const { data: walletData } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', user.id)
        .eq('type', 'tutor')
        .single()

      setTutor(tutorData)
      setWallet(walletData)
    } catch (error) {
      console.error('Error loading earnings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleWithdraw = () => {
    toast.info('Withdrawal feature coming soon! 💰')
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
      <div className="container mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-text-primary mb-2">My Earnings</h1>
          <p className="text-text-secondary">Track your earnings and manage payouts</p>
        </motion.div>

        {/* Earnings Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatsCard
            title="Total Earnings"
            value={`₹${tutor?.total_earnings || 0}`}
            icon={DollarSign}
            delay={0.1}
            gradient="bg-gradient-to-r from-success to-green-400"
          />
          <StatsCard
            title="Wallet Balance"
            value={`₹${wallet?.balance || 0}`}
            icon={Wallet}
            delay={0.2}
            gradient="bg-gradient-primary"
          />
          <StatsCard
            title="Total Sessions"
            value={tutor?.total_sessions || 0}
            icon={TrendingUp}
            delay={0.3}
          />
        </div>

        {/* Withdrawal Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-8"
        >
          <GlassCard>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center">
                <Download className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-text-primary">Withdraw Earnings</h2>
                <p className="text-text-secondary">Transfer money to your bank account</p>
              </div>
            </div>
            <div className="flex justify-between items-center p-6 glass rounded-xl mb-6">
              <div>
                <p className="text-text-secondary mb-2">Available for withdrawal</p>
                <p className="text-3xl font-bold text-text-primary">₹{wallet?.balance || 0}</p>
              </div>
              <PremiumButton onClick={handleWithdraw} size="lg">
                <Download className="w-5 h-5 mr-2" />
                Request Withdrawal
              </PremiumButton>
            </div>
            <div className="bg-primary/10 border border-primary/20 rounded-xl p-4">
              <p className="text-sm text-text-primary">
                <strong>Note:</strong> You earn 70% of each session fee. Platform commission is 30%.
                Earnings are credited to your wallet after session completion.
              </p>
            </div>
          </GlassCard>
        </motion.div>

        {/* Earnings Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <GlassCard>
            <h2 className="text-xl font-bold text-text-primary mb-6">Earnings Breakdown</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 glass rounded-xl">
                <div className="flex items-center gap-3">
                  <CreditCard className="w-5 h-5 text-primary" />
                  <span className="text-text-primary">Total Sessions Completed</span>
                </div>
                <span className="font-bold text-text-primary">{tutor?.total_sessions || 0}</span>
              </div>
              <div className="flex justify-between items-center p-4 glass rounded-xl">
                <div className="flex items-center gap-3">
                  <DollarSign className="w-5 h-5 text-success" />
                  <span className="text-text-primary">Total Earnings</span>
                </div>
                <span className="font-bold text-success">₹{tutor?.total_earnings || 0}</span>
              </div>
              <div className="flex justify-between items-center p-4 glass rounded-xl">
                <div className="flex items-center gap-3">
                  <Wallet className="w-5 h-5 text-primary" />
                  <span className="text-text-primary">Available Balance</span>
                </div>
                <span className="font-bold text-primary">₹{wallet?.balance || 0}</span>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  )
}
