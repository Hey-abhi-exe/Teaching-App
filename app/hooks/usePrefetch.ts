'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'

/**
 * Prefetch Hook
 * Automatically prefetches routes on hover for instant navigation
 * 
 * @example
 * const prefetch = usePrefetch()
 * <Link href="/dashboard" onMouseEnter={() => prefetch('/dashboard')}>
 */
export function usePrefetch() {
  const router = useRouter()
  const prefetchedRoutes = useRef<Set<string>>(new Set())

  const prefetch = (href: string) => {
    if (prefetchedRoutes.current.has(href)) return
    prefetchedRoutes.current.add(href)
    router.prefetch(href)
  }

  return prefetch
}

/**
 * Auto Prefetch Hook
 * Automatically prefetches routes when component mounts
 */
export function useAutoPrefetch(routes: string[]) {
  const prefetch = usePrefetch()

  useEffect(() => {
    routes.forEach(route => {
      // Prefetch after a short delay to avoid blocking initial render
      setTimeout(() => prefetch(route), 100)
    })
  }, [routes, prefetch])
}

