import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { editContentWithClaude } from '@/lib/claude'
import { withCache } from '@/lib/performance'
import { minifyHTML } from '@/lib/compression'

export const POST = withCache(async (request: NextRequest) => {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const body = await request.json()
    const { htmlContent, instructions, imageUrl, images, audio, videos, textToSpeech } = body
    
    if (!htmlContent || !instructions) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }
    
    const editedContent = await editContentWithClaude({
      htmlContent,
      instructions,
      imageUrl,
      images,
      audio,
      videos,
      textToSpeech
    })
    
    // Minify if content is large
    const contentSize = new Blob([editedContent]).size
    let finalContent = editedContent
    
    if (contentSize > 5 * 1024 * 1024) { // > 5MB
      console.log(`Content size ${(contentSize / 1024 / 1024).toFixed(2)}MB, minifying...`)
      const { minified, ratio } = minifyHTML(editedContent)
      finalContent = minified
      console.log(`Minified: ${ratio.toFixed(1)}% reduction`)
    }
    
    return NextResponse.json({ editedContent: finalContent })
  } catch (error) {
    console.error('Error editing with Claude:', error)
    return NextResponse.json(
      { error: 'Failed to edit content' },
      { status: 500 }
    )
  }
}, { ttl: 0 }) // No caching for user-specific edits
