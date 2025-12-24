'use client'

import { useEffect, useState } from 'react'
import Lottie from 'lottie-react'

interface LottieLoaderProps {
  message?: string
  size?: 'sm' | 'md' | 'lg'
}

const loadingAnimations = {
  finding: {
    // Simple loading animation JSON (you can replace with actual Lottie JSON)
    v: '5.7.4',
    fr: 30,
    ip: 0,
    op: 60,
    w: 200,
    h: 200,
    nm: 'Loading',
    ddd: 0,
    assets: [],
    layers: [
      {
        ddd: 0,
        ind: 1,
        ty: 4,
        nm: 'Circle',
        sr: 1,
        ks: {
          o: { a: 0, k: 100 },
          r: { a: 1, k: [{ i: { x: [0.833], y: [0.833] }, o: { x: [0.167], y: [0.167] }, t: 0, s: [0] }, { t: 60, s: [360] }] },
          p: { a: 0, k: [100, 100, 0] },
          a: { a: 0, k: [0, 0, 0] },
          s: { a: 0, k: [100, 100, 100] }
        },
        ao: 0,
        shapes: [
          {
            ty: 'gr',
            it: [
              {
                d: 1,
                ty: 'el',
                s: { a: 0, k: [50, 50] },
                p: { a: 0, k: [0, 0] },
                nm: 'Ellipse Path 1'
              },
              {
                ty: 'st',
                c: { a: 0, k: [0.388, 0.388, 0.961, 1] },
                o: { a: 0, k: 100 },
                w: { a: 0, k: 4 },
                lc: 2,
                lj: 1,
                ml: 4,
                bm: 0,
                nm: 'Stroke 1'
              },
              {
                ty: 'tr',
                p: { a: 0, k: [0, 0] },
                a: { a: 0, k: [0, 0] },
                s: { a: 0, k: [100, 100] },
                r: { a: 0, k: 0 },
                o: { a: 0, k: 100 },
                sk: { a: 0, k: 0 },
                sa: { a: 0, k: 0 },
                nm: 'Transform'
              }
            ],
            nm: 'Ellipse 1',
            mn: 'ADBE Vector Group',
            hd: false
          }
        ],
        ip: 0,
        op: 60,
        st: 0,
        bm: 0
      }
    ],
    markers: []
  }
}

export function LottieLoader({ message = 'Loading...', size = 'md' }: LottieLoaderProps) {
  const [animationData, setAnimationData] = useState<any>(null)

  useEffect(() => {
    // For now, we'll use a simple CSS animation
    // Replace with actual Lottie JSON file later
    setAnimationData(loadingAnimations.finding)
  }, [])

  const sizeClasses = {
    sm: 'w-16 h-16',
    md: 'w-32 h-32',
    lg: 'w-48 h-48'
  }

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-8">
      {animationData ? (
        <Lottie 
          animationData={animationData} 
          loop={true}
          className={sizeClasses[size]}
        />
      ) : (
        <div className={`${sizeClasses[size]} border-4 border-primary border-t-transparent rounded-full animate-spin`} />
      )}
      <p className="text-text-secondary text-sm animate-pulse">{message}</p>
    </div>
  )
}

export function FindingTutorLoader() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-12">
      <div className="relative w-32 h-32">
        <div className="absolute inset-0 border-4 border-primary/30 rounded-full" />
        <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <div className="absolute inset-4 border-4 border-primary/20 rounded-full" />
      </div>
      <div className="text-center">
        <p className="text-lg font-semibold text-text-primary mb-2">Finding Best Tutor...</p>
        <p className="text-sm text-text-secondary">Just a second</p>
      </div>
    </div>
  )
}

