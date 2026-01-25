import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { randomUUID } from 'crypto'

export async function GET() {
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
    
    const sites = await prisma.site.findMany({
      where: { userId: user.id },
      include: {
        Template: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })
    
    return NextResponse.json(sites)
  } catch (error) {
    console.error('Error fetching sites:', error)
    return NextResponse.json(
      { error: 'Failed to fetch sites' },
      { status: 500 }
    )
  }
}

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
    const { hostname, name, htmlContent, templateId, siteId, customDomain } = body
    
    // Validate HTML content size (MEDIUMTEXT limit is 16MB, set safe limit to 10MB)
    const MAX_SIZE = 10 * 1024 * 1024 // 10MB in bytes
    const contentSize = new Blob([htmlContent || '']).size
    
    if (contentSize > MAX_SIZE) {
      return NextResponse.json(
        { 
          error: `Site content too large: ${(contentSize / 1024 / 1024).toFixed(2)}MB. Maximum allowed: ${MAX_SIZE / 1024 / 1024}MB`,
          currentSize: contentSize,
          maxSize: MAX_SIZE
        },
        { status: 413 }
      )
    }
    
    // Validate hostname and name
    if (!hostname || hostname.trim() === '') {
      return NextResponse.json({ error: 'Hostname is required' }, { status: 400 })
    }
    
    if (!name || name.trim() === '') {
      return NextResponse.json({ error: 'Site name is required' }, { status: 400 })
    }
    
    // If siteId is provided, update existing site instead of creating new
    if (siteId) {
      const existingSite = await prisma.site.findUnique({
        where: { id: siteId }
      })
      
      if (!existingSite) {
        return NextResponse.json(
          { error: 'Site not found' },
          { status: 404 }
        )
      }
      
      if (existingSite.userId !== user.id) {
        return NextResponse.json(
          { error: 'Unauthorized' },
          { status: 403 }
        )
      }
      
      // Check if hostname is taken by a different site
      const hostnameConflict = await prisma.site.findFirst({
        where: {
          hostname,
          id: { not: siteId }
        }
      })
      
      if (hostnameConflict) {
        return NextResponse.json(
          { error: 'Hostname already taken' },
          { status: 400 }
        )
      }
      
      const updatedSite = await prisma.site.update({
        where: { id: siteId },
        data: {
          hostname,
          name,
          htmlContent,
          templateId,
          customDomain: customDomain || null,
          updatedAt: new Date()
        },
        include: {
          Template: true
        }
      })
      
      return NextResponse.json(updatedSite)
    }
    
    // Check if hostname is already taken (for new sites)
    const existingSite = await prisma.site.findUnique({
      where: { hostname }
    })
    
    if (existingSite) {
      return NextResponse.json(
        { error: 'Hostname already taken' },
        { status: 400 }
      )
    }
    
    const site = await prisma.site.create({
      data: {
        id: randomUUID(),
        hostname,
        name,
        htmlContent,
        templateId,
        userId: user.id,
        published: true,
        updatedAt: new Date()
      },
      include: {
        Template: true
      }
    })
    
    return NextResponse.json(site, { status: 201 })
  } catch (error) {
    console.error('Error creating site:', error)
    return NextResponse.json(
      { error: 'Failed to create site' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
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
    
    const { searchParams } = new URL(request.url)
    const siteId = searchParams.get('id')
    
    if (!siteId) {
      return NextResponse.json({ error: 'Site ID required' }, { status: 400 })
    }
    
    // Verify the site belongs to the user
    const site = await prisma.site.findUnique({
      where: { id: siteId }
    })
    
    if (!site) {
      return NextResponse.json({ error: 'Site not found' }, { status: 404 })
    }
    
    if (site.userId !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }
    
    // Delete the site
    await prisma.site.delete({
      where: { id: siteId }
    })
    
    return NextResponse.json({ message: 'Site deleted successfully' })
  } catch (error) {
    console.error('Error deleting site:', error)
    return NextResponse.json(
      { error: 'Failed to delete site' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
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
    const { siteId, published } = body
    
    if (!siteId) {
      return NextResponse.json({ error: 'Site ID required' }, { status: 400 })
    }
    
    if (typeof published !== 'boolean') {
      return NextResponse.json({ error: 'Published status required' }, { status: 400 })
    }
    
    // Verify the site belongs to the user
    const site = await prisma.site.findUnique({
      where: { id: siteId }
    })
    
    if (!site) {
      return NextResponse.json({ error: 'Site not found' }, { status: 404 })
    }
    
    if (site.userId !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }
    
    // Update publish status
    const updatedSite = await prisma.site.update({
      where: { id: siteId },
      data: {
        published,
        updatedAt: new Date()
      },
      include: {
        Template: true
      }
    })
    
    return NextResponse.json({
      message: `Site ${published ? 'published' : 'unpublished'} successfully`,
      site: updatedSite
    })
  } catch (error) {
    console.error('Error updating site:', error)
    return NextResponse.json(
      { error: 'Failed to update site' },
      { status: 500 }
    )
  }
}
