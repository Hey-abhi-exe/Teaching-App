'use client'

import { useState, useTransition } from 'react'
import toast from 'react-hot-toast'

/**
 * Optimistic UI Hook
 * Provides instant feedback while backend operations complete
 * 
 * @example
 * const { execute, isPending } = useOptimistic({
 *   onSuccess: () => toast.success('Done!'),
 *   onError: (err) => toast.error(err.message)
 * })
 * 
 * execute(async () => {
 *   await api.updateProfile(data)
 * })
 */
export function useOptimistic<T = any>({
  onSuccess,
  onError,
  optimisticUpdate,
}: {
  onSuccess?: (data: T) => void
  onError?: (error: Error) => void
  optimisticUpdate?: () => void
}) {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<Error | null>(null)

  const execute = async (asyncFn: () => Promise<T>) => {
    setError(null)
    
    // Optimistic update - show immediately
    if (optimisticUpdate) {
      optimisticUpdate()
    }

    startTransition(async () => {
      try {
        const result = await asyncFn()
        onSuccess?.(result)
        return result
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Unknown error')
        setError(error)
        onError?.(error)
        throw error
      }
    })
  }

  return {
    execute,
    isPending,
    error,
  }
}

/**
 * Optimistic Mutation Hook
 * Wrapper around React Query mutations with optimistic updates
 */
export function useOptimisticMutation<TData = any, TVariables = any>({
  mutationFn,
  onMutate,
  onSuccess,
  onError,
  invalidateQueries,
}: {
  mutationFn: (variables: TVariables) => Promise<TData>
  onMutate?: (variables: TVariables) => void | Promise<any>
  onSuccess?: (data: TData, variables: TVariables) => void
  onError?: (error: Error, variables: TVariables) => void
  invalidateQueries?: string[][]
}) {
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const mutate = async (variables: TVariables) => {
    setIsPending(true)
    setError(null)

    // Optimistic update
    const context = await onMutate?.(variables)

    try {
      const data = await mutationFn(variables)
      onSuccess?.(data, variables)
      return data
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error')
      setError(error)
      onError?.(error, variables)
      
      // Rollback optimistic update if needed
      if (context) {
        // Implement rollback logic here if needed
      }
      
      throw error
    } finally {
      setIsPending(false)
    }
  }

  return {
    mutate,
    isPending,
    error,
  }
}

