import { minify } from 'html-minifier-terser'
import pako from 'pako'

interface MinifyOptions {
  removeComments?: boolean
  collapseWhitespace?: boolean
  removeAttributeQuotes?: boolean
  minifyCSS?: boolean
  minifyJS?: boolean
}

export async function minifyHTML(
  html: string,
  options: MinifyOptions = {}
): Promise<string> {
  const defaultOptions = {
    removeComments: true,
    collapseWhitespace: true,
    removeAttributeQuotes: false,
    minifyCSS: true,
    minifyJS: true,
    removeEmptyAttributes: true,
    removeRedundantAttributes: true,
    removeScriptTypeAttributes: true,
    removeStyleLinkTypeAttributes: true,
    useShortDoctype: true,
    ...options,
  }

  try {
    return await minify(html, defaultOptions)
  } catch (error) {
    console.error('HTML minification error:', error)
    return html // Return original if minification fails
  }
}

export function compressString(str: string): Uint8Array {
  return pako.deflate(str, { level: 9 })
}

export function decompressString(compressed: Uint8Array): string {
  return pako.inflate(compressed, { to: 'string' })
}

export function getCompressionRatio(original: string, compressed: Uint8Array): number {
  const originalSize = new Blob([original]).size
  const compressedSize = compressed.length
  return ((1 - compressedSize / originalSize) * 100)
}

// Estimate savings from minification
export function estimateMinificationSavings(html: string): {
  originalSize: number
  estimatedSize: number
  savingsPercent: number
} {
  const originalSize = new Blob([html]).size
  
  // Rough estimate based on typical patterns
  const hasComments = html.includes('<!--')
  const hasExtraWhitespace = /\s{2,}/.test(html)
  const hasMinifiableCSS = html.includes('<style')
  const hasMinifiableJS = html.includes('<script')
  
  let estimatedReduction = 0
  if (hasComments) estimatedReduction += 0.05 // 5%
  if (hasExtraWhitespace) estimatedReduction += 0.15 // 15%
  if (hasMinifiableCSS) estimatedReduction += 0.1 // 10%
  if (hasMinifiableJS) estimatedReduction += 0.1 // 10%
  
  const estimatedSize = Math.floor(originalSize * (1 - Math.min(estimatedReduction, 0.4)))
  const savingsPercent = ((originalSize - estimatedSize) / originalSize) * 100
  
  return {
    originalSize,
    estimatedSize,
    savingsPercent
  }
}

// Simple minification without external library (fallback)
export function basicMinify(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, '') // Remove HTML comments
    .replace(/\/\*[\s\S]*?\*\//g, '') // Remove CSS comments
    .replace(/\/\/.*$/gm, '') // Remove JS single-line comments
    .replace(/\s+/g, ' ') // Collapse whitespace
    .replace(/>\s+</g, '><') // Remove spaces between tags
    .replace(/\s+>/g, '>') // Remove trailing whitespace before >
    .replace(/<\s+/g, '<') // Remove leading whitespace after <
    .trim()
}
