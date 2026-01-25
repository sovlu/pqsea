import { NextRequest, NextResponse } from 'next/server'
import { getFromCache, setInCache } from './cache'

export interface CacheConfig {
  ttl?: number // Time to live in milliseconds
  revalidate?: number // Revalidation time in seconds
  tags?: string[] // Cache tags for invalidation
}

export async function withCache<T>(
  key: string,
  fn: () => Promise<T>,
  config: CacheConfig = {}
): Promise<T> {
  // Check cache first
  const cached = getFromCache<T>(key)
  if (cached !== undefined) {
    return cached
  }

  // Execute function and cache result
  const result = await fn()
  setInCache(key, result, config.ttl)
  
  return result
}

export function getCacheKey(req: NextRequest): string {
  const url = new URL(req.url)
  return `${req.method}:${url.pathname}:${url.search}`
}

export function addCacheHeaders(
  response: NextResponse,
  maxAge: number = 3600
): NextResponse {
  response.headers.set('Cache-Control', `public, max-age=${maxAge}, s-maxage=${maxAge}, stale-while-revalidate=${maxAge * 2}`)
  return response
}

export function addNoCacheHeaders(response: NextResponse): NextResponse {
  response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate')
  response.headers.set('Pragma', 'no-cache')
  response.headers.set('Expires', '0')
  return response
}

// Performance monitoring utilities
export function measurePerformance<T>(
  fn: () => T,
  label: string
): T {
  const start = performance.now()
  const result = fn()
  const duration = performance.now() - start
  
  if (duration > 100) {
    console.warn(`⚠️ Slow operation: ${label} took ${duration.toFixed(2)}ms`)
  } else if (duration > 10) {
    console.log(`✓ ${label} completed in ${duration.toFixed(2)}ms`)
  }
  
  return result
}

export async function measureAsyncPerformance<T>(
  fn: () => Promise<T>,
  label: string
): Promise<T> {
  const start = performance.now()
  const result = await fn()
  const duration = performance.now() - start
  
  if (duration > 1000) {
    console.warn(`⚠️ Slow async operation: ${label} took ${duration.toFixed(2)}ms`)
  } else if (duration > 100) {
    console.log(`✓ ${label} completed in ${duration.toFixed(2)}ms`)
  }
  
  return result
}

// Debounce utility
export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => fn(...args), delay)
  }
}

// Throttle utility
export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      fn(...args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

// Lazy loading helper
export function createLazyLoader<T>(
  loader: () => Promise<T>
): () => Promise<T> {
  let cached: T | null = null
  let loading: Promise<T> | null = null
  
  return async () => {
    if (cached) return cached
    if (loading) return loading
    
    loading = loader()
    cached = await loading
    loading = null
    
    return cached
  }
}

// Batch operations helper
export async function batchProcess<T, R>(
  items: T[],
  processor: (item: T) => Promise<R>,
  batchSize: number = 10
): Promise<R[]> {
  const results: R[] = []
  
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize)
    const batchResults = await Promise.all(batch.map(processor))
    results.push(...batchResults)
  }
  
  return results
}
