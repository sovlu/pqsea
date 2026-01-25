import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { checkRateLimit, getClientIP, recordFailedRequest } from '@/lib/rate-limiter'

export async function proxy(request: NextRequest) {
  const hostname = request.headers.get('host') || ''
  const url = request.nextUrl
  
  // Get client IP for rate limiting
  const clientIP = getClientIP(request)
  const requestPath = url.pathname

  // ===== DDoS PROTECTION & RATE LIMITING =====
  // Skip rate limiting for static assets (they're cached anyway)
  const isStaticAsset = url.pathname.match(/\.(ico|png|jpg|jpeg|gif|svg|css|js|woff|woff2|ttf)$/)
  
  if (!isStaticAsset) {
    const rateCheck = checkRateLimit(
      clientIP,
      requestPath,
      request.headers.get('user-agent') || undefined
    )

    if (!rateCheck.allowed) {
      console.warn(`[SECURITY] Rate limit exceeded for IP ${clientIP}: ${rateCheck.reason}`)
      
      return new NextResponse(
        JSON.stringify({
          error: rateCheck.reason,
          retryAfter: rateCheck.retryAfter,
        }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'Retry-After': String(rateCheck.retryAfter || 60),
            'X-RateLimit-Limit': '100',
            'X-RateLimit-Remaining': '0',
          },
        }
      )
    }

    // Check for suspicious request patterns
    const suspiciousPatterns = [
      /(\%27)|(\')|(\-\-)|(\%23)|(#)/i,  // SQL injection
      /<script|javascript:|onerror=/i,    // XSS
      /\.\.\/|\.\.\\|%2e%2e/i,           // Directory traversal
      /;|\||&|\$\(|\`/,                   // Command injection
    ]

    const urlPath = url.pathname + url.search
    if (suspiciousPatterns.some(pattern => pattern.test(urlPath))) {
      console.error(`[SECURITY] Suspicious request from ${clientIP}: ${urlPath}`)
      recordFailedRequest(clientIP)
      return new NextResponse('Forbidden', { status: 403 })
    }

    // Check for suspicious user agents (scanning tools)
    const userAgent = request.headers.get('user-agent')?.toLowerCase() || ''
    const suspiciousAgents = [
      'sqlmap', 'nikto', 'nmap', 'masscan', 'nessus',
      'burpsuite', 'acunetix', 'havij', 'metasploit'
    ]

    if (suspiciousAgents.some(agent => userAgent.includes(agent))) {
      console.error(`[SECURITY] Suspicious user agent from ${clientIP}: ${userAgent}`)
      recordFailedRequest(clientIP)
      return new NextResponse('Forbidden', { status: 403 })
    }
  }
  
  // ===== PERFORMANCE & SECURITY HEADERS =====
  const response = NextResponse.next()
  
  // Add compression hint
  if (!request.headers.get('accept-encoding')?.includes('gzip')) {
    response.headers.set('Accept-Encoding', 'gzip, deflate, br')
  }
  
  // Add security headers
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  
  // Enable HTTP/2 Server Push hints
  if (requestPath === '/' || requestPath === '/editor' || requestPath === '/dashboard') {
    response.headers.append('Link', '</fonts/inter.woff2>; rel=preload; as=font; crossorigin')
    response.headers.append('Link', '</styles/critical.css>; rel=preload; as=style')
  }
  
  // Add timing headers for monitoring
  response.headers.set('X-Response-Time', Date.now().toString())
  
  // Static assets caching (1 year)
  if (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/images/') ||
    url.pathname.match(/\.(jpg|jpeg|png|gif|svg|ico|webp|woff|woff2|ttf|eot)$/)
  ) {
    response.headers.set(
      'Cache-Control',
      'public, max-age=31536000, immutable'
    )
  }
  
  // API routes caching
  if (url.pathname.startsWith('/api/templates') || url.pathname.startsWith('/api/sites')) {
    response.headers.set(
      'Cache-Control',
      'public, max-age=300, s-maxage=600, stale-while-revalidate=1200'
    )
  }
  
  // Skip custom domain routing for API routes, static files, and Next.js internals
  if (
    url.pathname.startsWith('/api') ||
    url.pathname.startsWith('/_next') ||
    url.pathname.startsWith('/static') ||
    isStaticAsset
  ) {
    return response
  }

  // Extract the base domain (remove port if present)
  const domain = hostname.split(':')[0]
  
  // Define your platform domain (change this to your actual domain)
  const platformDomain = process.env.NEXT_PUBLIC_PLATFORM_DOMAIN || 'localhost'
  
  // If the request is for the platform domain, proceed normally
  if (domain === platformDomain || domain.endsWith(`.${platformDomain}`)) {
    return response
  }
  
  // Otherwise, this is a custom domain - rewrite to the custom domain handler
  // This will internally route to /custom-domain/[domain] without changing the URL
  const rewriteUrl = new URL(`/custom-domain/${domain}`, request.url)
  return NextResponse.rewrite(rewriteUrl)
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}
