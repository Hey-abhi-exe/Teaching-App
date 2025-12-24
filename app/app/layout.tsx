import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import dynamic from 'next/dynamic'
import { Suspense } from 'react'
import './globals.css'
import { Toaster } from 'react-hot-toast'
import { ReactQueryProvider } from '@/lib/react-query'
import { AppProvider } from '@/context/AppContext'
import { PageLoader } from '@/components/ui/loaders/PageLoader'

// Dynamic imports for better performance
const PremiumNavbar = dynamic(() => import('@/components/layout/PremiumNavbar').then(mod => ({ default: mod.PremiumNavbar })), {
  ssr: true,
  loading: () => <div className="h-20 bg-background" />
})

const PremiumFooter = dynamic(() => import('@/components/layout/PremiumFooter').then(mod => ({ default: mod.PremiumFooter })), {
  ssr: true,
  loading: () => <div className="h-40 bg-background" />
})

const FloatingParticles = dynamic(() => import('@/components/animations/FloatingParticles').then(mod => ({ default: mod.FloatingParticles })), {
  ssr: false,
})

const PageTransition = dynamic(() => import('@/components/animations/PageTransition').then(mod => ({ default: mod.PageTransition })), {
  ssr: false,
  loading: () => null
})

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: {
    default: 'Mentora - Instant Doubt Solving Platform | Get Expert Help 24/7',
    template: '%s | Mentora'
  },
  description: 'Connect with verified tutors instantly. Solve your study doubts in real-time with expert help. Premium education platform trusted by 10K+ students.',
  keywords: ['doubt solving', 'online tutoring', 'instant help', 'study help', 'tutor matching', 'education platform', 'homework help'],
  authors: [{ name: 'Mentora Team' }],
  creator: 'Mentora',
  publisher: 'Mentora',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://mentora.com'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://mentora.com',
    siteName: 'Mentora',
    title: 'Mentora - Instant Doubt Solving Platform',
    description: 'Get instant help from verified tutors for your study doubts. Premium education platform.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Mentora - Instant Doubt Solving Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mentora - Instant Doubt Solving Platform',
    description: 'Get instant help from verified tutors for your study doubts.',
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'your-google-verification-code',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} flex flex-col min-h-screen bg-background font-body`}>
        <ReactQueryProvider>
          <AppProvider>
            <FloatingParticles />
            <PremiumNavbar />
            <main className="flex-grow pt-20">
              <Suspense fallback={<PageLoader />}>
                <PageTransition>
                  {children}
                </PageTransition>
              </Suspense>
            </main>
            <PremiumFooter />
            <Toaster 
              position="top-right"
              toastOptions={{
                style: {
                  background: 'rgba(15, 23, 42, 0.9)',
                  backdropFilter: 'blur(16px)',
                  color: '#FFFFFF',
                  border: '1px solid rgba(255, 255, 255, 0.18)',
                },
              }}
            />
          </AppProvider>
        </ReactQueryProvider>
      </body>
    </html>
  )
}
