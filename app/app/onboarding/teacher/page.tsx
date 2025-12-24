'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowRight, Upload, User, GraduationCap, BookOpen, Languages, DollarSign, Clock } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { AnimatedButton } from '@/components/ui/buttons/AnimatedButton'
import { PremiumInput } from '@/components/ui/PremiumInput'
import { FadeIn, SlideIn } from '@/components/animations/MotionProvider'
import { supabase } from '@/lib/supabaseClient'
import { getCurrentUser } from '@/lib/auth'
import toast from 'react-hot-toast'

/**
 * Teacher Onboarding Page
 * Collects teacher profile, qualifications, and pricing
 */
export default function TeacherOnboarding() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    full_name: '',
    profile_picture: '',
    qualifications: [] as string[],
    subjects: [] as string[],
    experience_years: '',
    languages: [] as string[],
    teaching_style: '',
    price_per_session: '',
    price_per_minute: '',
    availability_status: true,
  })

  const subjects = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology',
    'English', 'Hindi', 'Computer Science', 'History',
    'Geography', 'Economics', 'Business Studies'
  ]

  const languages = ['English', 'Hindi', 'Bengali', 'Tamil', 'Telugu', 'Marathi', 'Gujarati', 'Kannada']
  const qualifications = ['B.Tech', 'M.Tech', 'B.Sc', 'M.Sc', 'B.A', 'M.A', 'Ph.D', 'MBA', 'Other']

  const handleSubjectToggle = (subject: string) => {
    setFormData(prev => ({
      ...prev,
      subjects: prev.subjects.includes(subject)
        ? prev.subjects.filter(s => s !== subject)
        : [...prev.subjects, subject]
    }))
  }

  const handleLanguageToggle = (language: string) => {
    setFormData(prev => ({
      ...prev,
      languages: prev.languages.includes(language)
        ? prev.languages.filter(l => l !== language)
        : [...prev.languages, language]
    }))
  }

  const handleQualificationToggle = (qual: string) => {
    setFormData(prev => ({
      ...prev,
      qualifications: prev.qualifications.includes(qual)
        ? prev.qualifications.filter(q => q !== qual)
        : [...prev.qualifications, qual]
    }))
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      const { user } = await getCurrentUser()
      if (!user) return

      // Upload to Supabase Storage
      const fileExt = file.name.split('.').pop()
      const fileName = `${user.id}-${Date.now()}.${fileExt}`
      const filePath = `profiles/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file)

      if (uploadError) throw uploadError

      const { data } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath)

      setFormData({ ...formData, profile_picture: data.publicUrl })
      toast.success('Profile picture uploaded!')
    } catch (error: any) {
      console.error('Upload error:', error)
      toast.error('Failed to upload image')
    }
  }

  const handleNext = () => {
    if (step < 5) {
      setStep(step + 1)
    } else {
      handleSubmit()
    }
  }

  const handleSubmit = async () => {
    setLoading(true)
    try {
      const { user } = await getCurrentUser()
      if (!user) {
        toast.error('Please login first')
        router.push('/login')
        return
      }

      // Create teacher profile
      const { error } = await supabase
        .from('teachers')
        .insert({
          user_id: user.id,
          full_name: formData.full_name,
          profile_picture: formData.profile_picture,
          qualifications: formData.qualifications,
          subjects: formData.subjects,
          experience_years: parseInt(formData.experience_years) || 0,
          languages: formData.languages,
          teaching_style: formData.teaching_style,
          price_per_session: formData.price_per_session ? parseFloat(formData.price_per_session) : null,
          price_per_minute: formData.price_per_minute ? parseFloat(formData.price_per_minute) : null,
          availability_status: formData.availability_status,
          status: 'pending', // Needs admin approval
        })

      if (error) throw error

      toast.success('Profile submitted! Waiting for approval.')
      router.push('/tutor/dashboard')
    } catch (error: any) {
      console.error('Error saving teacher profile:', error)
      toast.error(error.message || 'Failed to save profile')
    } finally {
      setLoading(false)
    }
  }

  const canProceed = () => {
    switch (step) {
      case 1:
        return formData.full_name !== ''
      case 2:
        return formData.qualifications.length > 0 && formData.subjects.length > 0
      case 3:
        return formData.experience_years !== '' && formData.languages.length > 0
      case 4:
        return formData.teaching_style !== ''
      case 5:
        return formData.price_per_session !== '' || formData.price_per_minute !== ''
      default:
        return false
    }
  }

  return (
    <div className="min-h-screen py-12 px-4 bg-background">
      <div className="container mx-auto max-w-2xl">
        {/* Progress Bar */}
        <FadeIn>
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-text-secondary">
                Step {step} of 5
              </span>
              <span className="text-sm font-medium text-text-secondary">
                {Math.round((step / 5) * 100)}%
              </span>
            </div>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-primary"
                initial={{ width: 0 }}
                animate={{ width: `${(step / 5) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        </FadeIn>

        <GlassCard className="p-8">
          {/* Step 1: Basic Info */}
          {step === 1 && (
            <SlideIn>
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center mx-auto mb-4">
                  <User className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-text-primary mb-2">
                  Let's set up your profile
                </h2>
                <p className="text-text-secondary">
                  Start by telling us about yourself
                </p>
              </div>

              <div className="space-y-6">
                <PremiumInput
                  label="Full Name"
                  placeholder="Enter your full name"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  required
                />

                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">
                    Profile Picture
                  </label>
                  <div className="flex items-center gap-4">
                    {formData.profile_picture && (
                      <img
                        src={formData.profile_picture}
                        alt="Profile"
                        className="w-20 h-20 rounded-xl object-cover"
                      />
                    )}
                    <label className="flex items-center gap-2 px-4 py-2 rounded-xl glass cursor-pointer hover:glass-strong transition-all">
                      <Upload className="w-5 h-5 text-primary" />
                      <span className="text-sm font-medium text-text-primary">
                        Upload Photo
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </SlideIn>
          )}

          {/* Step 2: Qualifications & Subjects */}
          {step === 2 && (
            <SlideIn>
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center mx-auto mb-4">
                  <GraduationCap className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-text-primary mb-2">
                  Your qualifications & subjects
                </h2>
                <p className="text-text-secondary">
                  What can you teach?
                </p>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-3">
                    Qualifications
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {qualifications.map(qual => (
                      <motion.button
                        key={qual}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleQualificationToggle(qual)}
                        className={`
                          px-4 py-2 rounded-full text-sm font-medium transition-all
                          ${formData.qualifications.includes(qual)
                            ? 'bg-gradient-primary text-white'
                            : 'glass text-text-primary'
                          }
                        `}
                      >
                        {qual}
                      </motion.button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-3">
                    Subjects You Teach
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {subjects.map(subject => (
                      <motion.button
                        key={subject}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleSubjectToggle(subject)}
                        className={`
                          px-4 py-3 rounded-xl font-medium transition-all
                          ${formData.subjects.includes(subject)
                            ? 'bg-gradient-primary text-white shadow-lg'
                            : 'glass text-text-primary hover:glass-strong'
                          }
                        `}
                      >
                        {subject}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>
            </SlideIn>
          )}

          {/* Step 3: Experience & Languages */}
          {step === 3 && (
            <SlideIn>
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-text-primary mb-2">
                  Your experience
                </h2>
                <p className="text-text-secondary">
                  How long have you been teaching?
                </p>
              </div>

              <div className="space-y-6">
                <PremiumInput
                  label="Years of Experience"
                  type="number"
                  placeholder="e.g., 5"
                  value={formData.experience_years}
                  onChange={(e) => setFormData({ ...formData, experience_years: e.target.value })}
                  required
                />

                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-3">
                    Languages You Speak
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {languages.map(lang => (
                      <motion.button
                        key={lang}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleLanguageToggle(lang)}
                        className={`
                          px-4 py-2 rounded-full text-sm font-medium transition-all
                          ${formData.languages.includes(lang)
                            ? 'bg-gradient-secondary text-white'
                            : 'glass text-text-primary'
                          }
                        `}
                      >
                        {lang}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>
            </SlideIn>
          )}

          {/* Step 4: Teaching Style */}
          {step === 4 && (
            <SlideIn>
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-text-primary mb-2">
                  Your teaching style
                </h2>
                <p className="text-text-secondary">
                  Describe how you teach
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Teaching Style Description
                </label>
                <textarea
                  value={formData.teaching_style}
                  onChange={(e) => setFormData({ ...formData, teaching_style: e.target.value })}
                  placeholder="Describe your teaching approach, methods, and what makes you unique..."
                  rows={6}
                  className="w-full px-4 py-3 rounded-xl glass border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary text-text-primary resize-none"
                  required
                />
              </div>
            </SlideIn>
          )}

          {/* Step 5: Pricing */}
          {step === 5 && (
            <SlideIn>
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center mx-auto mb-4">
                  <DollarSign className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-text-primary mb-2">
                  Set your pricing
                </h2>
                <p className="text-text-secondary">
                  How much do you charge?
                </p>
              </div>

              <div className="space-y-4">
                <PremiumInput
                  label="Price per Session (₹)"
                  type="number"
                  placeholder="e.g., 500"
                  value={formData.price_per_session}
                  onChange={(e) => setFormData({ ...formData, price_per_session: e.target.value })}
                />
                <div className="text-center text-text-secondary text-sm">OR</div>
                <PremiumInput
                  label="Price per Minute (₹)"
                  type="number"
                  placeholder="e.g., 10"
                  value={formData.price_per_minute}
                  onChange={(e) => setFormData({ ...formData, price_per_minute: e.target.value })}
                />
                <p className="text-sm text-text-secondary">
                  You can change this anytime from your dashboard
                </p>
              </div>
            </SlideIn>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8">
            {step > 1 && (
              <AnimatedButton
                variant="secondary"
                onClick={() => setStep(step - 1)}
              >
                Back
              </AnimatedButton>
            )}
            <div className="ml-auto">
              <AnimatedButton
                variant="primary"
                onClick={handleNext}
                disabled={!canProceed() || loading}
                loading={loading && step === 5}
                icon={<ArrowRight className="w-5 h-5" />}
              >
                {step === 5 ? 'Complete Setup' : 'Next'}
              </AnimatedButton>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  )
}

