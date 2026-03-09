/**
 * Smart Query Hook
 * 
 * Intelligent data fetching with caching, deduplication, error handling,
 * and automatic retries. No hardcoded fetch logic in components.
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { APP_CONFIG } from '@/config'

export interface QueryOptions<T> {
  queryFn: () => Promise<T>
  cacheKey: string
  cacheTime?: number // ms, default: 5 minutes
  staleTime?: number // ms, default: 0 (always fresh)
  retryCount?: number // default: 3
  retryDelay?: number // ms, default: 1000
  enabled?: boolean // default: true
  refetchOnWindowFocus?: boolean // default: true
  refetchOnReconnect?: boolean // default: true
  onSuccess?: (data: T) => void
  onError?: (error: Error) => void
}

export interface QueryState<T> {
  data: T | null
  error: Error | null
  isLoading: boolean
  isFetching: boolean
  isError: boolean
  isSuccess: boolean
  lastUpdated: number | null
}

// In-memory cache
const cache = new Map<string, { data: unknown; timestamp: number }>()

function getCacheKey(key: string): string {
  return `query:${key}`
}

function getCachedData<T>(key: string, staleTime: number): T | null {
  const cached = cache.get(getCacheKey(key))
  if (!cached) return null
  
  const isStale = Date.now() - cached.timestamp > staleTime
  if (isStale) return null
  
  return cached.data as T
}

function setCachedData<T>(key: string, data: T, cacheTime: number): void {
  cache.set(getCacheKey(key), { data, timestamp: Date.now() })
  
  setTimeout(() => {
    cache.delete(getCacheKey(key))
  }, cacheTime)
}

export function useSmartQuery<T>(options: QueryOptions<T>): QueryState<T> & {
  refetch: () => Promise<void>
  invalidate: () => void
} {
  const {
    queryFn,
    cacheKey,
    cacheTime = 5 * 60 * 1000,
    staleTime = 0,
    retryCount = APP_CONFIG.api.retryAttempts,
    retryDelay = APP_CONFIG.api.retryDelay,
    enabled = true,
    refetchOnWindowFocus = true,
    refetchOnReconnect = true,
    onSuccess,
    onError,
  } = options

  const [state, setState] = useState<QueryState<T>>({
    data: null,
    error: null,
    isLoading: enabled,
    isFetching: false,
    isError: false,
    isSuccess: false,
    lastUpdated: null,
  })

  const abortControllerRef = useRef<AbortController | null>(null)
  const isMountedRef = useRef(true)

  const executeQuery = useCallback(async (isBackground = false): Promise<void> => {
    if (!isMountedRef.current) return

    const cached = getCachedData<T>(cacheKey, staleTime)
    if (cached && !isBackground) {
      setState((prev) => ({
        ...prev,
        data: cached,
        isLoading: false,
        isSuccess: true,
        lastUpdated: Date.now(),
      }))
      onSuccess?.(cached)
      return
    }

    if (!isBackground) {
      setState((prev) => ({ ...prev, isFetching: true }))
    }

    abortControllerRef.current?.abort()
    abortControllerRef.current = new AbortController()

    let attempts = 0
    let lastError: Error | null = null

    while (attempts <= retryCount) {
      try {
        const data = await queryFn()
        
        if (!isMountedRef.current) return

        setCachedData(cacheKey, data, cacheTime)
        setState({
          data,
          error: null,
          isLoading: false,
          isFetching: false,
          isError: false,
          isSuccess: true,
          lastUpdated: Date.now(),
        })
        
        onSuccess?.(data)
        return
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error))
        attempts++
        
        if (attempts <= retryCount) {
          await new Promise((resolve) => setTimeout(resolve, retryDelay * attempts))
        }
      }
    }

    if (!isMountedRef.current) return

    setState({
      data: null,
      error: lastError,
      isLoading: false,
      isFetching: false,
      isError: true,
      isSuccess: false,
      lastUpdated: null,
    })
    
    onError?.(lastError!)
  }, [queryFn, cacheKey, cacheTime, staleTime, retryCount, retryDelay, onSuccess, onError])

  const refetch = useCallback(async () => {
    await executeQuery(false)
  }, [executeQuery])

  const invalidate = useCallback(() => {
    cache.delete(getCacheKey(cacheKey))
  }, [cacheKey])

  useEffect(() => {
    isMountedRef.current = true
    
    if (enabled) {
      executeQuery()
    }
    
    return () => {
      isMountedRef.current = false
      abortControllerRef.current?.abort()
    }
  }, [enabled, executeQuery])

  useEffect(() => {
    if (!refetchOnWindowFocus || !enabled) return

    const handleFocus = () => {
      const cached = getCachedData<T>(cacheKey, staleTime)
      if (!cached) {
        executeQuery(true)
      }
    }

    window.addEventListener('focus', handleFocus)
    return () => window.removeEventListener('focus', handleFocus)
  }, [refetchOnWindowFocus, enabled, cacheKey, staleTime, executeQuery])

  useEffect(() => {
    if (!refetchOnReconnect || !enabled) return

    const handleOnline = () => {
      executeQuery(true)
    }

    window.addEventListener('online', handleOnline)
    return () => window.removeEventListener('online', handleOnline)
  }, [refetchOnReconnect, enabled, executeQuery])

  return { ...state, refetch, invalidate }
}

export function invalidateQuery(cacheKey: string): void {
  cache.delete(`query:${cacheKey}`)
}

export function clearQueryCache(): void {
  cache.clear()
}
