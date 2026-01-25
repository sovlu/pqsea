import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

/**
 * Process domain payment
 * POST /api/domains/payment
 * Body: { siteId: string, customDomain: string, amount: number, paymentMethod: string }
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
    const { siteId, customDomain, amount, paymentMethod } = body

    if (!siteId || !customDomain) {
      return NextResponse.json(
        { error: 'Site ID and custom domain are required' },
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

    // Here you would integrate with your payment processor (Stripe, PayPal, etc.)
    // For now, we'll mark as paid directly
    // TODO: Add actual payment processing
    
    const paymentSuccessful = true // Replace with actual payment verification

    if (paymentSuccessful) {
      // Mark domain as paid
      await prisma.site.update({
        where: { id: siteId },
        data: {
          domainPaid: true,
          customDomain,
          updatedAt: new Date()
        }
      })

      return NextResponse.json({
        success: true,
        message: 'Payment processed successfully',
        domainPaid: true,
        customDomain
      })
    } else {
      return NextResponse.json(
        { error: 'Payment failed' },
        { status: 402 }
      )
    }
  } catch (error) {
    console.error('Payment error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Payment processing failed' },
      { status: 500 }
    )
  }
}

/**
 * Check payment status
 * GET /api/domains/payment?siteId=xxx
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const siteId = searchParams.get('siteId')

    if (!siteId) {
      return NextResponse.json(
        { error: 'Site ID is required' },
        { status: 400 }
      )
    }

    const site = await prisma.site.findUnique({
      where: { id: siteId },
      select: {
        id: true,
        customDomain: true,
        domainPaid: true,
        userId: true
      }
    })

    if (!site) {
      return NextResponse.json({ error: 'Site not found' }, { status: 404 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user || site.userId !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    return NextResponse.json({
      siteId: site.id,
      customDomain: site.customDomain,
      domainPaid: site.domainPaid
    })
  } catch (error) {
    console.error('Payment check error:', error)
    return NextResponse.json(
      { error: 'Failed to check payment status' },
      { status: 500 }
    )
  }
}
