import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { leasewebDomains } from '@/lib/leaseweb'

/**
 * Check domain availability
 * POST /api/domains/check
 * Body: { domain: string } or { domains: string[] }
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { domain, domains } = body

    if (domains && Array.isArray(domains)) {
      // Check multiple domains
      const results = await leasewebDomains.checkMultipleAvailability(domains)
      return NextResponse.json({ results })
    } else if (domain) {
      // Check single domain
      const result = await leasewebDomains.checkAvailability(domain)
      return NextResponse.json(result)
    } else {
      return NextResponse.json(
        { error: 'Please provide domain or domains parameter' },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error('Domain check error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to check domain availability' },
      { status: 500 }
    )
  }
}
