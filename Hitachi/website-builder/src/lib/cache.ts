import { LRUCache } from 'lru-cache'

// LRU cache for frequently accessed data
const cache = new LRUCache<string, any>({
  max: 500, // Maximum 500 items
  ttl: 1000 * 60 * 15, // 15 minutes TTL
  updateAgeOnGet: true,
  updateAgeOnHas: true,
})

export const getFromCache = <T>(key: string): T | undefined => {
  return cache.get(key) as T | undefined
}

export const setInCache = <T>(key: string, value: T, ttl?: number): void => {
  cache.set(key, value, { ttl })
}

export const deleteFromCache = (key: string): void => {
  cache.delete(key)
}

export const clearCache = (): void => {
  cache.clear()
}

export const getCacheSize = (): number => {
  return cache.size
}

// Template cache with longer TTL
const templateCache = new LRUCache<string, any>({
  max: 200,
  ttl: 1000 * 60 * 60, // 1 hour TTL
})

export const templateCacheOps = {
  get: <T>(key: string): T | undefined => templateCache.get(key) as T | undefined,
  set: <T>(key: string, value: T): void => templateCache.set(key, value),
  delete: (key: string): void => templateCache.delete(key),
  clear: (): void => templateCache.clear(),
}

// Site cache with medium TTL
const siteCache = new LRUCache<string, any>({
  max: 1000,
  ttl: 1000 * 60 * 5, // 5 minutes TTL
})

export const siteCacheOps = {
  get: <T>(key: string): T | undefined => siteCache.get(key) as T | undefined,
  set: <T>(key: string, value: T): void => siteCache.set(key, value),
  delete: (key: string): void => siteCache.delete(key),
  clear: (): void => siteCache.clear(),
}
