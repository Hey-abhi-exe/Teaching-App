'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabaseClient'

// Generic Supabase query hook with caching
export function useSupabaseQuery<T>(
  key: string[],
  queryFn: () => Promise<T>,
  options?: {
    enabled?: boolean
    staleTime?: number
  }
) {
  return useQuery({
    queryKey: key,
    queryFn: queryFn,
    staleTime: options?.staleTime || 60 * 1000,
    enabled: options?.enabled !== false,
  })
}

// Generic Supabase mutation hook with optimistic updates
export function useSupabaseMutation<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options?: {
    onSuccess?: (data: TData) => void
    onError?: (error: Error) => void
    invalidateQueries?: string[][]
    optimisticUpdate?: {
      queryKey: string[]
      updateFn: (old: any, variables: TVariables) => any
    }
  }
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: mutationFn,
    onMutate: async (variables) => {
      // Cancel outgoing refetches
      if (options?.optimisticUpdate) {
        await queryClient.cancelQueries({ queryKey: options.optimisticUpdate.queryKey })
        
        // Snapshot previous value
        const previous = queryClient.getQueryData(options.optimisticUpdate.queryKey)
        
        // Optimistically update
        queryClient.setQueryData(
          options.optimisticUpdate.queryKey,
          options.optimisticUpdate.updateFn(previous, variables)
        )
        
        return { previous }
      }
    },
    onError: (error, variables, context: any) => {
      // Rollback on error
      if (options?.optimisticUpdate && context?.previous) {
        queryClient.setQueryData(
          options.optimisticUpdate.queryKey,
          context.previous
        )
      }
      options?.onError?.(error as Error)
    },
    onSuccess: (data) => {
      // Invalidate and refetch
      if (options?.invalidateQueries) {
        options.invalidateQueries.forEach(queryKey => {
          queryClient.invalidateQueries({ queryKey })
        })
      }
      options?.onSuccess?.(data)
    },
  })
}

// Pre-built hooks
export function useProfile(userId?: string) {
  return useSupabaseQuery(
    ['profile', userId || 'current'],
    async () => {
      // First check session
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        console.log('❌ No session in useProfile')
        throw new Error('Not authenticated')
      }

      const currentUserId = userId || session.user.id
      if (!currentUserId) {
        throw new Error('No user ID available')
      }
      
      console.log('🔍 Fetching profile for user:', currentUserId)
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', currentUserId)
        .single()
      
      if (error) {
        // If profile doesn't exist, return null instead of throwing
        if (error.code === 'PGRST116') {
          console.log('⚠️ Profile not found for user:', currentUserId)
          return null
        }
        console.error('❌ Profile fetch error:', error)
        throw error
      }
      
      console.log('✅ Profile loaded:', data?.name, 'role:', data?.role)
      return data
    },
    { 
      enabled: true, // Always enabled, will check session inside
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
    }
  )
}

export function useStudentData(userId?: string) {
  return useSupabaseQuery(
    ['student', userId || 'current'],
    async () => {
      if (!userId) {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) throw new Error('Not authenticated')
        userId = user.id
      }
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .eq('user_id', userId)
        .single()
      if (error) throw error
      return data
    },
    { enabled: !!userId }
  )
}

export function useTutorData(userId?: string) {
  return useSupabaseQuery(
    ['tutor', userId || 'current'],
    async () => {
      if (!userId) {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) throw new Error('Not authenticated')
        userId = user.id
      }
      const { data, error } = await supabase
        .from('tutors')
        .select('*')
        .eq('user_id', userId)
        .single()
      if (error) throw error
      return data
    },
    { enabled: !!userId }
  )
}

