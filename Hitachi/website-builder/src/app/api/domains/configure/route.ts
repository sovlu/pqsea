import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { leasewebDomains } from '@/lib/leaseweb'
import { prisma } from '@/lib/prisma'

/**
 * Configure DNS for a custom domain
 * POST /api/domains/configure
 * Body: { siteId: string, customDomain: string, serverIP: string }
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const body = await request.json()
    const { siteId, customDomain, serverIP } = body

    if (!siteId || !customDomain || !serverIP) {
      return NextResponse.json(
        { error: 'Site ID, custom domain, and server IP are required' },
        { status: 400 }
      )
    }

    // Get the site
    const site = await prisma.site.findUnique({
      where: { id: siteId }
    })

    if (!site) {
      return NextResponse.json({ error: 'Site not found' }, { status: 404 })
    }

    // Verify the site belongs to the user
    if (site.userId !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Check if user has paid for this domain
    if (!site.domainPaid) {
      return NextResponse.json(
        { 
          error: 'Payment required',
          message: 'Please complete payment before DNS configuration'
        },
        { status: 402 } // Payment Required
      )
    }

    // Configure DNS using shared Leaseweb account
    try {
      await leasewebDomains.autoConfigureDNS(customDomain, serverIP)

      // Update site with custom domain
      await prisma.site.update({
        where: { id: siteId },
        data: {
          customDomain,
          updatedAt: new Date()
        }
      })

      return NextResponse.json({
        success: true,
        message: 'DNS configured successfully',
        customDomain,
        serverIP
      })
    } catch (dnsError) {
      console.error('DNS configuration failed:', dnsError)
      return NextResponse.json(
        { 
          error: 'DNS configuration failed',
          message: dnsError instanceof Error ? dnsError.message : 'Unknown error'
        },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('Domain configuration error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to configure domain' },
      { status: 500 }
    )
  }
}
