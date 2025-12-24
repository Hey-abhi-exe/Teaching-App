'use client'

import { createContext, useContext, ReactNode } from 'react'
import { useRouter } from 'next/navigation'

/**
 * App Context
 * Global application state and utilities
 */
interface AppContextType {
  router: ReturnType<typeof useRouter>
  // Add more global state here as needed
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: ReactNode }) {
  const router = useRouter()

  return (
    <AppContext.Provider value={{ router }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within AppProvider')
  }
  return context
}

