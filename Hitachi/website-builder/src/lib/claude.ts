import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
})

export interface ClaudeEditRequest {
  htmlContent: string
  instructions: string
  imageUrl?: string
  images?: Array<{
    url: string
    name: string
    size: number
    originalSize: number
  }>
  audio?: {
    url: string
    name: string
    size: number
  }
  videos?: Array<{
    url: string
    name: string
    size: number
  }>
  textToSpeech?: {
    text: string
    voice: 'male' | 'female'
    autoPlay: boolean
  }
}

export async function editContentWithClaude({ 
  htmlContent, 
  instructions,
  imageUrl,
  images
}: ClaudeEditRequest): Promise<string> {
  let imageSection = ''
  
  // Handle multiple compressed images
  if (images && images.length > 0) {
    imageSection = `\n\nThe user has uploaded ${images.length} compressed image(s) that you can use:\n\n`
    images.forEach((img, idx) => {
      imageSection += `Image ${idx + 1}: "${img.name}"\n`
      imageSection += `  - Use this in HTML: <img src="${img.url}" alt="${img.name.replace(/\.[^.]+$/, '')}" />\n`
      imageSection += `  - Compressed size: ${(img.size / 1024).toFixed(0)} KB (saved ${(((img.originalSize - img.size) / img.originalSize) * 100).toFixed(0)}%)\n\n`
    })
    imageSection += 'These images are already optimized and ready to use inline (data URLs).\n'
  }
  // Legacy single image URL
  else if (imageUrl) {
    imageSection = `\n\nThe user has provided an image at: ${imageUrl}\n\nYou can reference this image in the HTML using: <img src="${imageUrl}" alt="description" />\n`
  }

  const prompt = imageSection
    ? `You are a web content editor. Edit the following HTML content according to these instructions: "${instructions}"${imageSection}
Current HTML:
\`\`\`html
${htmlContent}
\`\`\`

Return ONLY the edited HTML content with the images properly integrated, no explanations or markdown code blocks.`
    : `You are a web content editor. Edit the following HTML content according to these instructions: "${instructions}"
        
Current HTML:
\`\`\`html
${htmlContent}
\`\`\`

Return ONLY the edited HTML content, no explanations or markdown code blocks.`

  const message = await anthropic.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 4096,
    messages: [
      {
        role: 'user',
        content: prompt
      }
    ]
  })

  const content = message.content[0]
  if (content.type === 'text') {
    return content.text
  }
  
  throw new Error('Unexpected response from Claude')
}
