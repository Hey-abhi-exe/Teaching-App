'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabaseClient'
import { getCurrentUser } from '@/lib/auth'
import { PremiumButton } from '@/components/ui/PremiumButton'
import { PremiumInput } from '@/components/ui/PremiumInput'
import { GlassCard } from '@/components/ui/GlassCard'
import toast from 'react-hot-toast'
import { User, Mail, Phone, Save, Camera, Shield } from 'lucide-react'

export default function ProfilePage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    avatar: ''
  })

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      const { user: authUser } = await getCurrentUser()
      if (!authUser) {
        router.push('/login')
        return
      }

      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .single()

      setUser(authUser)
      setProfile(profileData)
      setFormData({
        name: profileData?.name || '',
        email: profileData?.email || authUser.email || '',
        phone: profileData?.phone || '',
        avatar: profileData?.avatar || ''
      })
    } catch (error) {
      console.error('Error loading profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          name: formData.name,
          phone: formData.phone,
          avatar: formData.avatar,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id)

      if (error) throw error

      toast.success('Profile updated successfully! ✅')
      loadProfile()
    } catch (error: any) {
      toast.error(error.message || 'Failed to update profile')
    } finally {
      setSaving(false)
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
      <div className="container mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-text-primary mb-2">My Profile</h1>
          <p className="text-text-secondary">Manage your account settings and preferences</p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Profile Picture */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <GlassCard>
              <div className="text-center">
                <div className="w-32 h-32 rounded-full bg-gradient-primary flex items-center justify-center mx-auto mb-4 relative overflow-hidden">
                  {formData.avatar ? (
                    <img src={formData.avatar} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-16 h-16 text-white" />
                  )}
                  <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
                    <Camera className="w-6 h-6 text-white" />
                  </div>
                </div>
                <h3 className="text-xl font-bold text-text-primary mb-1">{profile?.name}</h3>
                <p className="text-sm text-text-secondary capitalize mb-4">{profile?.role}</p>
                <div className="flex items-center justify-center gap-2 text-sm text-success">
                  <Shield className="w-4 h-4" />
                  <span>Verified Account</span>
                </div>
              </div>
            </GlassCard>
          </motion.div>

          {/* Profile Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="md:col-span-2"
          >
            <GlassCard>
              <form onSubmit={handleSave} className="space-y-6">
                <PremiumInput
                  label="Full Name"
                  icon={<User className="w-5 h-5" />}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />

                <PremiumInput
                  label="Email"
                  type="email"
                  icon={<Mail className="w-5 h-5" />}
                  value={formData.email}
                  disabled
                  className="opacity-60"
                />

                <PremiumInput
                  label="Phone"
                  type="tel"
                  icon={<Phone className="w-5 h-5" />}
                  placeholder="+91 1234567890"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />

                <PremiumInput
                  label="Avatar URL"
                  icon={<Camera className="w-5 h-5" />}
                  placeholder="https://example.com/avatar.jpg"
                  value={formData.avatar}
                  onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                />

                <PremiumButton 
                  type="submit" 
                  className="w-full" 
                  loading={saving}
                  size="lg"
                >
                  <Save className="w-5 h-5 mr-2" />
                  Save Changes
                </PremiumButton>
              </form>
            </GlassCard>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
