import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { generateAdvancedContent } from '@/lib/claude-advanced'
import { withCache } from '@/lib/performance'
import { minifyHTML } from '@/lib/compression'

export const POST = withCache(async (request: NextRequest) => {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { content, prompt, imageUrl, images, audio, videos, textToSpeech, dataSource, features } = body

    if (!content || !prompt) {
      return NextResponse.json(
        { error: 'Content and prompt are required' },
        { status: 400 }
      )
    }

    const editedContent = await generateAdvancedContent({
      content,
      prompt,
      imageUrl,
      images,
      audio,
      videos,
      textToSpeech,
      dataSource,
      features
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

    return NextResponse.json({ content: finalContent })
  } catch (error) {
    console.error('Advanced Claude edit error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate content' },
      { status: 500 }
    )
  }
}, { ttl: 0 }) // No caching for user-specific edits
