'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'
import { getCurrentUser, signOut } from '@/lib/auth'
import { Button } from '@/components/ui/Button'
import { Menu, X, User, LogOut } from 'lucide-react'

export function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const checkUser = async () => {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser()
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

  useEffect(() => {
    checkUser()
    
    // Listen for auth changes
    const { data } = supabase.auth.onAuthStateChange(() => {
      checkUser()
    })

    return () => {
      data.subscription.unsubscribe()
    }
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
    setUser(null)
  }

  const isActive = (path: string) => pathname === path

  if (loading) return null

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="text-2xl font-bold text-primary-600">
            Mentora
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            <Link 
              href="/" 
              className={`${isActive('/') ? 'text-primary-600 font-semibold' : 'text-gray-700 hover:text-primary-600'}`}
            >
              Home
            </Link>
            
            {user ? (
              <>
                {user.role === 'student' && (
                  <Link 
                    href="/student/dashboard"
                    className={`${isActive('/student/dashboard') ? 'text-primary-600 font-semibold' : 'text-gray-700 hover:text-primary-600'}`}
                  >
                    Dashboard
                  </Link>
                )}
                {user.role === 'tutor' && (
                  <Link 
                    href="/tutor/dashboard"
                    className={`${isActive('/tutor/dashboard') ? 'text-primary-600 font-semibold' : 'text-gray-700 hover:text-primary-600'}`}
                  >
                    Dashboard
                  </Link>
                )}
                <Link 
                  href="/profile"
                  className={`${isActive('/profile') ? 'text-primary-600 font-semibold' : 'text-gray-700 hover:text-primary-600'}`}
                >
                  Profile
                </Link>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="outline" size="sm">Login</Button>
                </Link>
                <Link href="/register/student">
                  <Button size="sm">Get Started</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 space-y-4">
            <Link href="/" className="block">Home</Link>
            {user ? (
              <>
                {user.role === 'student' && (
                  <Link href="/student/dashboard" className="block">Dashboard</Link>
                )}
                {user.role === 'tutor' && (
                  <Link href="/tutor/dashboard" className="block">Dashboard</Link>
                )}
                <Link href="/profile" className="block">Profile</Link>
                <button onClick={handleLogout} className="block w-full text-left">Logout</button>
              </>
            ) : (
              <>
                <Link href="/login" className="block">Login</Link>
                <Link href="/register/student" className="block">Get Started</Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}

