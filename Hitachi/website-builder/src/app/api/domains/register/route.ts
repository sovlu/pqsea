import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { leasewebDomains } from '@/lib/leaseweb'
import { prisma } from '@/lib/prisma'

/**
 * Register a new domain
 * POST /api/domains/register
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
    const { 
      domain, 
      registrant, 
      siteId, 
      autoConfigureDNS = true,
      serverIP 
    } = body

    // Validate required fields
    if (!domain || !registrant) {
      return NextResponse.json(
        { error: 'Domain and registrant information are required' },
        { status: 400 }
      )
    }

    // Get default nameservers (your platform's DNS servers)
    const platformNameservers = [
      'ns1.your-platform.com',
      'ns2.your-platform.com',
    ]

    // Register domain with Leaseweb
    const registration = await leasewebDomains.registerDomain({
      domain,
      registrant,
      nameservers: platformNameservers,
      autoRenew: true,
    })

    // If serverIP provided and autoConfigureDNS is true, configure DNS automatically
    if (autoConfigureDNS && serverIP) {
      try {
        await leasewebDomains.autoConfigureDNS(domain, serverIP)
      } catch (dnsError) {
        console.error('DNS auto-configuration failed:', dnsError)
        // Don't fail the registration, just log the error
      }
    }

    // If siteId provided, associate domain with the site
    if (siteId) {
      await prisma.site.update({
        where: { id: siteId },
        data: { 
          customDomain: domain,
          updatedAt: new Date()
        }
      })
    }

    return NextResponse.json({
      success: true,
      registration,
      message: 'Domain registered successfully'
    })
  } catch (error) {
    console.error('Domain registration error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to register domain' },
      { status: 500 }
    )
  }
}

/**
 * Get domain information
 * GET /api/domains/register?domain=example.com
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const domain = searchParams.get('domain')

    if (!domain) {
      // List all domains
      const domains = await leasewebDomains.listDomains()
      return NextResponse.json({ domains })
    }

    // Get specific domain info
    const domainInfo = await leasewebDomains.getDomain(domain)
    return NextResponse.json(domainInfo)
  } catch (error) {
    console.error('Domain fetch error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch domain' },
      { status: 500 }
    )
  }
}
