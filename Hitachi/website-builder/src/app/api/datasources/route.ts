import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { randomUUID } from 'crypto'
import * as XLSX from 'xlsx'

/**
 * Get all data sources for a site
 * GET /api/datasources?siteId=xxx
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

    const dataSources = await prisma.dataSource.findMany({
      where: { siteId }
    })

    return NextResponse.json(dataSources)
  } catch (error) {
    console.error('Get data sources error:', error)
    return NextResponse.json(
      { error: 'Failed to get data sources' },
      { status: 500 }
    )
  }
}

/**
 * Create a new data source
 * POST /api/datasources
 * Body: { siteId: string, name: string, type: string, url?: string, data?: string, config?: object }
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
    const { siteId, name, type, url, data, config } = body

    if (!siteId || !name || !type) {
      return NextResponse.json(
        { error: 'Site ID, name, and type are required' },
        { status: 400 }
      )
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

    const dataSource = await prisma.dataSource.create({
      data: {
        id: randomUUID(),
        siteId,
        name,
        type,
        url,
        data,
        config: config ? JSON.stringify(config) : null,
        updatedAt: new Date()
      }
    })

    return NextResponse.json(dataSource)
  } catch (error) {
    console.error('Create data source error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create data source' },
      { status: 500 }
    )
  }
}

/**
 * Upload and parse Excel file
 * POST /api/datasources/excel
 * Body: FormData with 'file' and 'siteId'
 */
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    const siteId = formData.get('siteId') as string
    const name = formData.get('name') as string || file.name

    if (!file || !siteId) {
      return NextResponse.json(
        { error: 'File and site ID are required' },
        { status: 400 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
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

    // Parse Excel file
    const buffer = await file.arrayBuffer()
    const workbook = XLSX.read(buffer)
    const sheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[sheetName]
    const jsonData = XLSX.utils.sheet_to_json(worksheet)

    // Create data source
    const dataSource = await prisma.dataSource.create({
      data: {
        id: randomUUID(),
        siteId,
        name,
        type: 'excel',
        data: JSON.stringify(jsonData),
        config: JSON.stringify({ 
          fileName: file.name,
          sheetName,
          rowCount: jsonData.length
        }),
        updatedAt: new Date()
      }
    })

    return NextResponse.json({
      dataSource,
      preview: jsonData.slice(0, 10) // Return first 10 rows as preview
    })
  } catch (error) {
    console.error('Excel upload error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to process Excel file' },
      { status: 500 }
    )
  }
}
