'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowRight, GraduationCap, BookOpen, Languages, Target, Wallet } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { AnimatedButton } from '@/components/ui/buttons/AnimatedButton'
import { PremiumInput } from '@/components/ui/PremiumInput'
import { FadeIn, SlideIn } from '@/components/animations/MotionProvider'
import { supabase } from '@/lib/supabaseClient'
import { getCurrentUser } from '@/lib/auth'
import toast from 'react-hot-toast'

/**
 * Student Onboarding Page
 * Collects student preferences and learning style
 */
export default function StudentOnboarding() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    class_grade: '',
    preferred_subjects: [] as string[],
    exam_type: '',
    language_preference: [] as string[],
    learning_style: '',
    budget_comfort: '',
  })

  const subjects = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology',
    'English', 'Hindi', 'Computer Science', 'History',
    'Geography', 'Economics', 'Business Studies'
  ]

  const languages = ['English', 'Hindi', 'Bengali', 'Tamil', 'Telugu', 'Marathi', 'Gujarati', 'Kannada']
  const examTypes = ['CBSE', 'ICSE', 'State Board', 'IGCSE', 'IB', 'JEE', 'NEET', 'Other']
  const learningStyles = [
    { value: 'quick_help', label: 'Quick Help', desc: 'Get instant answers to specific doubts' },
    { value: 'in_depth', label: 'In-Depth Learning', desc: 'Comprehensive understanding of topics' },
    { value: 'doubt_solving', label: 'Doubt Solving', desc: 'Focus on solving problems and clearing concepts' },
  ]

  const handleSubjectToggle = (subject: string) => {
    setFormData(prev => ({
      ...prev,
      preferred_subjects: prev.preferred_subjects.includes(subject)
        ? prev.preferred_subjects.filter(s => s !== subject)
        : [...prev.preferred_subjects, subject]
    }))
  }

  const handleLanguageToggle = (language: string) => {
    setFormData(prev => ({
      ...prev,
      language_preference: prev.language_preference.includes(language)
        ? prev.language_preference.filter(l => l !== language)
        : [...prev.language_preference, language]
    }))
  }

  const handleNext = () => {
    if (step < 4) {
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

      // Save student preferences
      const { error } = await supabase
        .from('student_preferences')
        .upsert({
          user_id: user.id,
          ...formData,
          preferred_subjects: formData.preferred_subjects,
          language_preference: formData.language_preference,
          budget_comfort: formData.budget_comfort ? parseFloat(formData.budget_comfort) : null,
        })

      if (error) throw error

      toast.success('Profile setup complete!')
      router.push('/teachers')
    } catch (error: any) {
      console.error('Error saving preferences:', error)
      toast.error(error.message || 'Failed to save preferences')
    } finally {
      setLoading(false)
    }
  }

  const canProceed = () => {
    switch (step) {
      case 1:
        return formData.class_grade !== ''
      case 2:
        return formData.preferred_subjects.length > 0
      case 3:
        return formData.learning_style !== '' && formData.language_preference.length > 0
      case 4:
        return true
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
                Step {step} of 4
              </span>
              <span className="text-sm font-medium text-text-secondary">
                {Math.round((step / 4) * 100)}%
              </span>
            </div>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-primary"
                initial={{ width: 0 }}
                animate={{ width: `${(step / 4) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        </FadeIn>

        <GlassCard className="p-8">
          {/* Step 1: Class/Grade */}
          {step === 1 && (
            <SlideIn>
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center mx-auto mb-4">
                  <GraduationCap className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-text-primary mb-2">
                  What's your class or grade?
                </h2>
                <p className="text-text-secondary">
                  Help us match you with the right teachers
                </p>
              </div>

              <div className="space-y-4">
                <PremiumInput
                  label="Class/Grade"
                  placeholder="e.g., Class 10, Grade 12, B.Tech 2nd Year"
                  value={formData.class_grade}
                  onChange={(e) => setFormData({ ...formData, class_grade: e.target.value })}
                  required
                />
                <PremiumInput
                  label="Exam Type (Optional)"
                  placeholder="e.g., CBSE, ICSE, JEE, NEET"
                  value={formData.exam_type}
                  onChange={(e) => setFormData({ ...formData, exam_type: e.target.value })}
                />
              </div>
            </SlideIn>
          )}

          {/* Step 2: Subjects */}
          {step === 2 && (
            <SlideIn>
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-text-primary mb-2">
                  Which subjects do you need help with?
                </h2>
                <p className="text-text-secondary">
                  Select all that apply
                </p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {subjects.map(subject => (
                  <motion.button
                    key={subject}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleSubjectToggle(subject)}
                    className={`
                      px-4 py-3 rounded-xl font-medium transition-all
                      ${formData.preferred_subjects.includes(subject)
                        ? 'bg-gradient-primary text-white shadow-lg'
                        : 'glass text-text-primary hover:glass-strong'
                      }
                    `}
                  >
                    {subject}
                  </motion.button>
                ))}
              </div>
            </SlideIn>
          )}

          {/* Step 3: Learning Style & Language */}
          {step === 3 && (
            <SlideIn>
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center mx-auto mb-4">
                  <Target className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-text-primary mb-2">
                  How do you like to learn?
                </h2>
                <p className="text-text-secondary">
                  Choose your preferred learning style
                </p>
              </div>

              <div className="space-y-4 mb-8">
                {learningStyles.map(style => (
                  <motion.button
                    key={style.value}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setFormData({ ...formData, learning_style: style.value })}
                    className={`
                      w-full p-4 rounded-xl text-left transition-all
                      ${formData.learning_style === style.value
                        ? 'glass-strong border-2 border-primary'
                        : 'glass border-2 border-transparent'
                      }
                    `}
                  >
                    <div className="font-semibold text-text-primary mb-1">
                      {style.label}
                    </div>
                    <div className="text-sm text-text-secondary">
                      {style.desc}
                    </div>
                  </motion.button>
                ))}
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-text-secondary mb-3">
                  Preferred Languages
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
                        ${formData.language_preference.includes(lang)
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
            </SlideIn>
          )}

          {/* Step 4: Budget */}
          {step === 4 && (
            <SlideIn>
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center mx-auto mb-4">
                  <Wallet className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-text-primary mb-2">
                  What's your budget comfort?
                </h2>
                <p className="text-text-secondary">
                  This helps us show you relevant teachers
                </p>
              </div>

              <div className="space-y-4">
                <PremiumInput
                  label="Budget per Session (₹)"
                  type="number"
                  placeholder="e.g., 500"
                  value={formData.budget_comfort}
                  onChange={(e) => setFormData({ ...formData, budget_comfort: e.target.value })}
                />
                <p className="text-sm text-text-secondary">
                  Don't worry, you can always adjust this later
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
                loading={loading && step === 4}
                icon={<ArrowRight className="w-5 h-5" />}
              >
                {step === 4 ? 'Complete Setup' : 'Next'}
              </AnimatedButton>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  )
}

