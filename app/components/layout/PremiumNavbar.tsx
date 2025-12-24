'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '@/lib/supabaseClient'
import { getCurrentUser, signOut } from '@/lib/auth'
import { PremiumButton } from '@/components/ui/PremiumButton'
import { Menu, X, User, LogOut, GraduationCap } from 'lucide-react'

export function PremiumNavbar() {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    checkUser()
    
    const { data } = supabase.auth.onAuthStateChange(() => {
      checkUser()
    })

    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }

    window.addEventListener('scroll', handleScroll)
    return () => {
      data.subscription.unsubscribe()
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const checkUser = async () => {
    try {
      const { user: authUser } = await getCurrentUser()
      if (authUser) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
          .single()
        setUser(profile)
      } else {
        setUser(null)
      }
    } catch (error) {
      console.error('Error checking user:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await signOut()
    router.push('/')
    setUser(null)
  }

  const isActive = (path: string) => pathname === path

  if (loading) return null

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-smooth ${
        scrolled ? 'glass-strong' : 'glass'
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
            >
              <GraduationCap className="w-8 h-8 text-primary" />
            </motion.div>
            <span className="text-2xl font-bold text-gradient">Mentora</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            <Link 
              href="/" 
              className={`transition-smooth ${
                isActive('/') 
                  ? 'text-primary font-semibold' 
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Home
            </Link>
            
            {user ? (
              <>
                {user.role === 'admin' && (
                  <Link 
                    href="/admin/dashboard"
                    className={`transition-smooth ${
                      isActive('/admin/dashboard')
                        ? 'text-primary font-semibold'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    Admin
                  </Link>
                )}
                {user.role === 'student' && (
                  <Link 
                    href="/student/dashboard"
                    className={`transition-smooth ${
                      isActive('/student/dashboard')
                        ? 'text-primary font-semibold'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    Dashboard
                  </Link>
                )}
                {user.role === 'tutor' && (
                  <Link 
                    href="/tutor/dashboard"
                    className={`transition-smooth ${
                      isActive('/tutor/dashboard')
                        ? 'text-primary font-semibold'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    Dashboard
                  </Link>
                )}
                <Link 
                  href="/profile"
                  className={`transition-smooth ${
                    isActive('/profile')
                      ? 'text-primary font-semibold'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  Profile
                </Link>
                <PremiumButton
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </PremiumButton>
              </>
            ) : (
              <>
                <Link href="/login">
                  <PremiumButton variant="secondary" size="sm">Login</PremiumButton>
                </Link>
                <Link href="/register/student">
                  <PremiumButton size="sm">Get Started</PremiumButton>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 glass rounded-lg"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden py-4 space-y-4"
            >
              <Link href="/" className="block py-2">Home</Link>
              {user ? (
                <>
                  {user.role === 'student' && (
                    <Link href="/student/dashboard" className="block py-2">Dashboard</Link>
                  )}
                  {user.role === 'tutor' && (
                    <Link href="/tutor/dashboard" className="block py-2">Dashboard</Link>
                  )}
                  <Link href="/profile" className="block py-2">Profile</Link>
                  <button onClick={handleLogout} className="block w-full text-left py-2">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="block py-2">Login</Link>
                  <Link href="/register/student" className="block py-2">Get Started</Link>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  )
}

