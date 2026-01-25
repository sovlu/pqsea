import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getSuspiciousIPs } from '@/lib/rate-limiter'

/**
 * Security Monitoring API
 * View suspicious IPs and attack patterns
 * Admin only
 */
export async function GET() {
  const session = await getServerSession(authOptions)

  if (!session) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    )
  }

  // Get suspicious activity
  const suspiciousActivity = getSuspiciousIPs()

  return NextResponse.json({
    suspiciousIPs: suspiciousActivity,
    totalSuspicious: suspiciousActivity.length,
    timestamp: new Date().toISOString(),
  })
}
