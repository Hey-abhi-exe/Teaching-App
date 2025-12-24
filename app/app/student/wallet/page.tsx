'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabaseClient'
import { getCurrentUser } from '@/lib/auth'
import { PremiumButton } from '@/components/ui/PremiumButton'
import { GlassCard } from '@/components/ui/GlassCard'
import toast from 'react-hot-toast'
import { Wallet, Plus, ArrowUpRight, ArrowDownRight, TrendingUp, CreditCard } from 'lucide-react'

export default function StudentWalletPage() {
  const router = useRouter()
  const [wallet, setWallet] = useState<any>(null)
  const [transactions, setTransactions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadWallet()
  }, [])

  const loadWallet = async () => {
    try {
      const { user } = await getCurrentUser()
      if (!user) {
        router.push('/login')
        return
      }

      const { data: walletData } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', user.id)
        .eq('type', 'student')
        .single()

      const { data: transactionsData } = await supabase
        .from('transactions')
        .select('*')
        .eq('wallet_id', walletData?.id)
        .order('created_at', { ascending: false })
        .limit(50)

      setWallet(walletData)
      setTransactions(transactionsData || [])
    } catch (error) {
      console.error('Error loading wallet:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddMoney = () => {
    toast.info('Payment integration coming soon! 💳')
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
          <h1 className="text-4xl font-bold text-text-primary mb-2">My Wallet</h1>
          <p className="text-text-secondary">Manage your balance and transactions</p>
        </motion.div>

        {/* Wallet Balance Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-8"
        >
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-purple-600 to-pink-600 p-8 text-white">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl" />
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <p className="text-white/80 mb-2 text-sm">Available Balance</p>
                  <p className="text-5xl font-bold">₹{wallet?.balance || 0}</p>
                </div>
                <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <Wallet className="w-10 h-10" />
                </div>
              </div>
              <PremiumButton 
                variant="secondary" 
                size="lg"
                onClick={handleAddMoney}
                className="bg-white/20 hover:bg-white/30 border-white/30"
              >
                <Plus className="w-5 h-5 mr-2" />
                Add Money
              </PremiumButton>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-6 mb-8">
          <GlassCard>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-success to-green-400 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-text-secondary text-sm">Total Spent</p>
                <p className="text-2xl font-bold text-text-primary">₹{wallet?.total_spent || 0}</p>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-text-secondary text-sm">Total Added</p>
                <p className="text-2xl font-bold text-text-primary">₹{wallet?.total_earned || 0}</p>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Transactions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <GlassCard>
            <h2 className="text-2xl font-bold text-text-primary mb-6">Transaction History</h2>
            <div className="divide-y divide-white/10">
              {transactions.length === 0 ? (
                <div className="py-12 text-center">
                  <CreditCard className="w-16 h-16 text-text-secondary mx-auto mb-4 opacity-50" />
                  <p className="text-text-secondary">No transactions yet</p>
                </div>
              ) : (
                transactions.map((tx, index) => (
                  <motion.div
                    key={tx.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="py-4 flex justify-between items-center"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        tx.type === 'credit' 
                          ? 'bg-success/20' 
                          : 'bg-red-500/20'
                      }`}>
                        {tx.type === 'credit' ? (
                          <ArrowDownRight className="w-5 h-5 text-success" />
                        ) : (
                          <ArrowUpRight className="w-5 h-5 text-red-400" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-text-primary">{tx.description}</p>
                        <p className="text-sm text-text-secondary">
                          {new Date(tx.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold ${
                        tx.type === 'credit' ? 'text-success' : 'text-red-400'
                      }`}>
                        {tx.type === 'credit' ? '+' : '-'}₹{tx.amount}
                      </p>
                      <p className={`text-xs ${
                        tx.status === 'completed' ? 'text-success' :
                        tx.status === 'failed' ? 'text-red-400' :
                        'text-accent'
                      }`}>
                        {tx.status}
                      </p>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  )
}
