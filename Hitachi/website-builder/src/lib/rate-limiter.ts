/**
 * Rate Limiter & DDoS Protection
 * Detects and blocks malicious request patterns
 */

interface RequestRecord {
  count: number
  firstRequest: number
  lastRequest: number
  blocked: boolean
  suspiciousPatterns: string[]
}

interface AttackPattern {
  rapidRequests: number
  differentPaths: Set<string>
  userAgentChanges: number
  failedRequests: number
}

// In-memory store (use Redis in production)
const requestMap = new Map<string, RequestRecord>()
const attackPatterns = new Map<string, AttackPattern>()

// Configuration
const RATE_LIMITS = {
  perSecond: 50,        // Max 50 requests per second (page loads multiple assets)
  perMinute: 500,       // Max 500 requests per minute
  perHour: 5000,        // Max 5000 requests per hour
  burstLimit: 100,      // Max 100 requests in burst (for fast page loads)
}

const DDOS_THRESHOLDS = {
  rapidFireMs: 10,      // Requests faster than 10ms apart (extremely fast)
  pathVariety: 200,     // Accessing 200+ different paths rapidly
  failureRate: 0.5,     // 50% failed requests
  blockDuration: 300000, // Block for 5 minutes
}

export function getRateLimitKey(ip: string, identifier?: string): string {
  return identifier ? `${ip}:${identifier}` : ip
}

export function checkRateLimit(
  ip: string,
  path?: string,
  userAgent?: string
): { allowed: boolean; reason?: string; retryAfter?: number } {
  const key = getRateLimitKey(ip)
  const now = Date.now()
  
  // Get or create record
  let record = requestMap.get(key)
  if (!record) {
    record = {
      count: 0,
      firstRequest: now,
      lastRequest: now,
      blocked: false,
      suspiciousPatterns: [],
    }
    requestMap.set(key, record)
  }

  // Check if currently blocked
  if (record.blocked) {
    const blockExpiry = record.lastRequest + DDOS_THRESHOLDS.blockDuration
    if (now < blockExpiry) {
      return {
        allowed: false,
        reason: 'IP temporarily blocked for suspicious activity',
        retryAfter: Math.ceil((blockExpiry - now) / 1000),
      }
    } else {
      // Unblock and reset
      record.blocked = false
      record.suspiciousPatterns = []
      record.count = 0
    }
  }

  // Track attack patterns
  let pattern = attackPatterns.get(key)
  if (!pattern) {
    pattern = {
      rapidRequests: 0,
      differentPaths: new Set(),
      userAgentChanges: 0,
      failedRequests: 0,
    }
    attackPatterns.set(key, pattern)
  }

  // Check for rapid-fire requests (DDoS indicator)
  const timeSinceLastRequest = now - record.lastRequest
  if (timeSinceLastRequest < DDOS_THRESHOLDS.rapidFireMs) {
    pattern.rapidRequests++
    record.suspiciousPatterns.push('rapid-fire')
    
    if (pattern.rapidRequests > RATE_LIMITS.burstLimit) {
      record.blocked = true
      record.lastRequest = now
      return {
        allowed: false,
        reason: 'DDoS attack detected - too many rapid requests',
        retryAfter: DDOS_THRESHOLDS.blockDuration / 1000,
      }
    }
  } else {
    pattern.rapidRequests = Math.max(0, pattern.rapidRequests - 1)
  }

  // Track path variety (scanning behavior)
  if (path) {
    pattern.differentPaths.add(path)
    if (pattern.differentPaths.size > DDOS_THRESHOLDS.pathVariety) {
      record.suspiciousPatterns.push('path-scanning')
      record.blocked = true
      record.lastRequest = now
      return {
        allowed: false,
        reason: 'Suspicious scanning activity detected',
        retryAfter: DDOS_THRESHOLDS.blockDuration / 1000,
      }
    }
  }

  // Reset counters if enough time has passed
  const oneHour = 60 * 60 * 1000
  if (now - record.firstRequest > oneHour) {
    record.count = 0
    record.firstRequest = now
    pattern.differentPaths.clear()
  }

  // Increment request count
  record.count++
  record.lastRequest = now

  // Check rate limits
  const timePassed = now - record.firstRequest
  const requestsPerSecond = record.count / (timePassed / 1000)
  const requestsPerMinute = record.count / (timePassed / 60000)

  // Per-second limit
  if (requestsPerSecond > RATE_LIMITS.perSecond) {
    return {
      allowed: false,
      reason: 'Rate limit exceeded - too many requests per second',
      retryAfter: 1,
    }
  }

  // Per-minute limit
  if (requestsPerMinute > RATE_LIMITS.perMinute && timePassed < 60000) {
    return {
      allowed: false,
      reason: 'Rate limit exceeded - too many requests per minute',
      retryAfter: 60,
    }
  }

  // Per-hour limit
  if (record.count > RATE_LIMITS.perHour && timePassed < oneHour) {
    return {
      allowed: false,
      reason: 'Rate limit exceeded - too many requests per hour',
      retryAfter: 3600,
    }
  }

  return { allowed: true }
}

export function recordFailedRequest(ip: string): void {
  const key = getRateLimitKey(ip)
  const pattern = attackPatterns.get(key)
  
  if (pattern) {
    pattern.failedRequests++
    
    const record = requestMap.get(key)
    if (record) {
      const failureRate = pattern.failedRequests / record.count
      
      if (failureRate > DDOS_THRESHOLDS.failureRate && record.count > 10) {
        record.blocked = true
        record.suspiciousPatterns.push('high-failure-rate')
        record.lastRequest = Date.now()
      }
    }
  }
}

export function getSuspiciousIPs(): Array<{ ip: string; patterns: string[]; requestCount: number }> {
  const suspicious: Array<{ ip: string; patterns: string[]; requestCount: number }> = []
  
  requestMap.forEach((record, ip) => {
    if (record.suspiciousPatterns.length > 0 || record.blocked) {
      suspicious.push({
        ip,
        patterns: record.suspiciousPatterns,
        requestCount: record.count,
      })
    }
  })
  
  return suspicious
}

export function clearOldRecords(): void {
  const now = Date.now()
  const oneHour = 60 * 60 * 1000
  
  requestMap.forEach((record, key) => {
    if (now - record.lastRequest > oneHour && !record.blocked) {
      requestMap.delete(key)
      attackPatterns.delete(key)
    }
  })
}

// Clean up old records every 10 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(clearOldRecords, 10 * 60 * 1000)
}

export function getClientIP(request: Request): string {
  // Check various headers for real IP (in case behind proxy/CDN)
  const headers = request.headers
  
  return (
    headers.get('x-real-ip') ||
    headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    headers.get('cf-connecting-ip') || // Cloudflare
    headers.get('x-client-ip') ||
    headers.get('x-cluster-client-ip') ||
    'unknown'
  )
}
