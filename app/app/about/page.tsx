import { Metadata } from 'next'
import { GlassCard } from '@/components/ui/GlassCard'
import { GraduationCap, Target, Users, Award } from 'lucide-react'

export const metadata: Metadata = {
  title: 'About Us - Mentora',
  description: 'Learn about Mentora - World\'s #1 instant doubt solving platform. Our mission, vision, and commitment to excellence in education.',
  openGraph: {
    title: 'About Us - Mentora',
    description: 'Learn about Mentora and our mission to revolutionize education.',
  },
}

export default function AboutPage() {
  return (
    <div className="min-h-screen py-20 px-4">
      <div className="container mx-auto max-w-4xl">
        {/* Hero */}
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent">
            About Mentora
          </h1>
          <p className="text-xl text-text-secondary max-w-2xl mx-auto">
            Revolutionizing education through instant, personalized learning experiences
          </p>
        </div>

        {/* Mission */}
        <GlassCard className="mb-8">
          <div className="flex items-start gap-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center flex-shrink-0">
              <Target className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-text-primary mb-4">Our Mission</h2>
              <p className="text-text-secondary leading-relaxed text-lg">
                Mentora is dedicated to making quality education accessible to every student, 
                everywhere. We connect students with verified tutors for instant doubt solving, 
                ensuring that learning never stops, no matter the time or place. Our platform 
                empowers students to excel and tutors to share their expertise.
              </p>
            </div>
          </div>
        </GlassCard>

        {/* Vision */}
        <GlassCard className="mb-8">
          <div className="flex items-start gap-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
              <Award className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-text-primary mb-4">Our Vision</h2>
              <p className="text-text-secondary leading-relaxed text-lg">
                To become the world's most trusted and widely-used education platform, 
                transforming how students learn and tutors teach. We envision a future where 
                every student has instant access to expert help, and every qualified tutor 
                can make a meaningful impact.
              </p>
            </div>
          </div>
        </GlassCard>

        {/* What We Do */}
        <GlassCard className="mb-8">
          <h2 className="text-3xl font-bold text-text-primary mb-6">What We Do</h2>
          <p className="text-text-secondary mb-6 text-lg">
            We provide an on-demand platform where students can instantly connect with 
            qualified tutors for personalized help with their academic doubts. Our platform 
            features:
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
              <span className="text-text-primary">Instant tutor matching based on subject and availability</span>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
              <span className="text-text-primary">Live video sessions with interactive whiteboard</span>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
              <span className="text-text-primary">Secure payment system with transparent pricing</span>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
              <span className="text-text-primary">Verified and rated tutors</span>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
              <span className="text-text-primary">Session history and learning analytics</span>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
              <span className="text-text-primary">24/7 availability</span>
            </div>
          </div>
        </GlassCard>

        {/* For Students */}
        <GlassCard className="mb-8">
          <div className="flex items-start gap-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-success to-green-400 flex items-center justify-center flex-shrink-0">
              <GraduationCap className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-text-primary mb-4">For Students</h2>
              <p className="text-text-secondary leading-relaxed text-lg">
                Get instant help whenever you need it. Simply post your doubt, and we'll 
                match you with the best available tutor. Learn at your own pace, on your 
                own schedule. Our platform ensures you get quality help from verified experts 
                in minutes, not hours.
              </p>
            </div>
          </div>
        </GlassCard>

        {/* For Tutors */}
        <GlassCard>
          <div className="flex items-start gap-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-accent to-yellow-400 flex items-center justify-center flex-shrink-0">
              <Users className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-text-primary mb-4">For Tutors</h2>
              <p className="text-text-secondary leading-relaxed text-lg">
                Share your knowledge and earn while helping students. Set your own rates, 
                manage your availability, and build your reputation through quality teaching. 
                Our platform provides you with the tools and support to make a meaningful 
                impact on students' lives.
              </p>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
