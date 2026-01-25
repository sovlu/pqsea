'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSession } from 'next-auth/react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'

function EditorContent() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const templateId = searchParams.get('templateId')
  const siteId = searchParams.get('siteId')
  
  const [htmlContent, setHtmlContent] = useState('')
  const [instructions, setInstructions] = useState('')
  const [loading, setLoading] = useState(false)
  const [siteName, setSiteName] = useState('')
  const [hostname, setHostname] = useState('')
  const [uploadedImageUrl, setUploadedImageUrl] = useState('')
  const [uploadedImages, setUploadedImages] = useState<Array<{ url: string; name: string; size: number; originalSize: number }>>([])
  const [isCompressing, setIsCompressing] = useState(false)
  const [uploadedAudio, setUploadedAudio] = useState<{ url: string; name: string; size: number } | null>(null)
  const [isProcessingAudio, setIsProcessingAudio] = useState(false)
  const [uploadedVideos, setUploadedVideos] = useState<Array<{ url: string; name: string; size: number }>>([])
  const [isProcessingVideo, setIsProcessingVideo] = useState(false)
  const [textToSpeech, setTextToSpeech] = useState('')
  const [ttsVoice, setTtsVoice] = useState<'male' | 'female'>('female')
  const [ttsAutoPlay, setTtsAutoPlay] = useState(true)
  const [excelFile, setExcelFile] = useState<File | null>(null)
  const [excelData, setExcelData] = useState<any[]>([])
  const [enableMultiPage, setEnableMultiPage] = useState(false)
  const [enableCharts, setEnableCharts] = useState(false)
  const [enableExternalAPI, setEnableExternalAPI] = useState(false)
  const [validationErrors, setValidationErrors] = useState<string[]>([])
  const [validationWarnings, setValidationWarnings] = useState<string[]>([])
  const [isValidating, setIsValidating] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
      return
    }
    
    if (status !== 'authenticated') {
      return
    }
    
    if (templateId) {
      fetch(`/api/templates`)
        .then(res => res.json())
        .then(templates => {
          const template = templates.find((t: any) => t.id === templateId)
          if (template) {
            setHtmlContent(template.htmlContent)
          }
        })
    } else if (siteId) {
      fetch(`/api/sites`)
        .then(res => res.json())
        .then(sites => {
          const site = sites.find((s: any) => s.id === siteId)
          if (site) {
            setHtmlContent(site.htmlContent)
            setSiteName(site.name)
            setHostname(site.hostname)
          }
        })
    }
  }, [templateId, siteId, status, router])

  const handleEditWithClaude = async () => {
    if (!instructions.trim()) {
      alert('Please enter editing instructions')
      return
    }

    setLoading(true)
    try {
      const useAdvanced = enableMultiPage || enableCharts || enableExternalAPI || excelData.length > 0
      
      const endpoint = useAdvanced ? '/api/claude/advanced' : '/api/claude/edit'
      const body = useAdvanced ? {
        content: htmlContent,
        prompt: instructions,
        imageUrl: uploadedImageUrl || undefined,
        images: uploadedImages.length > 0 ? uploadedImages : undefined,
        audio: uploadedAudio || undefined,
        videos: uploadedVideos.length > 0 ? uploadedVideos : undefined,
        textToSpeech: textToSpeech ? {
          text: textToSpeech,
          voice: ttsVoice,
          autoPlay: ttsAutoPlay
        } : undefined,
        dataSource: excelData.length > 0 ? {
          name: excelFile?.name || 'Data',
          type: 'excel',
          data: excelData
        } : undefined,
        features: {
          multiPage: enableMultiPage,
          charts: enableCharts,
          dataVisualization: excelData.length > 0 || enableCharts,
          externalAPI: enableExternalAPI
        }
      } : {
        htmlContent,
        instructions,
        imageUrl: uploadedImageUrl || undefined,
        images: uploadedImages.length > 0 ? uploadedImages : undefined,
        audio: uploadedAudio || undefined,
        videos: uploadedVideos.length > 0 ? uploadedVideos : undefined,
        textToSpeech: textToSpeech ? {
          text: textToSpeech,
          voice: ttsVoice,
          autoPlay: ttsAutoPlay
        } : undefined
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })

      if (!response.ok) {
        throw new Error('Failed to edit content')
      }

      const data = await response.json()
      const newContent = useAdvanced ? data.content : data.editedContent
      setHtmlContent(newContent)
      setInstructions('')
      setUploadedImageUrl('')
      setUploadedImages([])
      // Keep audio and TTS in case user wants to use them again
      // setUploadedAudio(null)
      // setTextToSpeech('')
      
      // Auto-validate after Claude generates content
      validateHTML(newContent)
      alert('Content updated successfully! Check validation results below.')
    } catch (error) {
      console.error('Error:', error)
      alert('Failed to edit content')
    } finally {
      setLoading(false)
    }
  }

  // Compress image with optimized quality
  const compressImage = async (file: File, maxSizeMB = 1.5, aggressive = false): Promise<{ blob: Blob; dataUrl: string }> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      
      reader.onload = (e) => {
        const img = new Image()
        img.src = e.target?.result as string
        
        img.onload = () => {
          const canvas = document.createElement('canvas')
          let width = img.width
          let height = img.height
          
          // Smart resize - more aggressive if needed
          let maxWidth = aggressive ? 1920 : 2560
          let maxHeight = aggressive ? 1920 : 2560
          
          // Further reduce for very large images
          if (aggressive && (width > 3000 || height > 3000)) {
            maxWidth = 1280
            maxHeight = 1280
          }
          
          // Only resize if larger than max dimensions
          if (width > maxWidth || height > maxHeight) {
            const ratio = Math.min(maxWidth / width, maxHeight / height)
            width = Math.round(width * ratio)
            height = Math.round(height * ratio)
          }
          
          canvas.width = width
          canvas.height = height
          
          const ctx = canvas.getContext('2d', { alpha: false })
          if (!ctx) {
            reject(new Error('Failed to get canvas context'))
            return
          }
          
          // High-quality image rendering
          ctx.imageSmoothingEnabled = true
          ctx.imageSmoothingQuality = 'high'
          
          // Fill white background for JPEGs (prevents transparency issues)
          ctx.fillStyle = '#FFFFFF'
          ctx.fillRect(0, 0, width, height)
          
          ctx.drawImage(img, 0, 0, width, height)
          
          // Adjust quality settings based on mode
          let quality = aggressive ? 0.75 : 0.92
          const minQuality = aggressive ? 0.4 : 0.65
          
          const tryCompress = () => {
            canvas.toBlob(
              (blob) => {
                if (!blob) {
                  reject(new Error('Failed to compress image'))
                  return
                }
                
                const sizeMB = blob.size / 1024 / 1024
                
                // If still too large and quality can be reduced, try again
                if (sizeMB > maxSizeMB && quality > minQuality) {
                  quality -= 0.05
                  tryCompress()
                } else {
                  // Convert to data URL
                  const reader2 = new FileReader()
                  reader2.readAsDataURL(blob)
                  reader2.onload = () => {
                    resolve({ blob, dataUrl: reader2.result as string })
                  }
                  reader2.onerror = () => reject(new Error('Failed to convert to data URL'))
                }
              },
              'image/jpeg',
              quality
            )
          }
          
          tryCompress()
        }
        
        img.onerror = () => reject(new Error('Failed to load image'))
      }
      
      reader.onerror = () => reject(new Error('Failed to read file'))
    })
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'))
    
    if (imageFiles.length === 0) {
      alert('Please select image files')
      return
    }

    if (imageFiles.length > 10) {
      alert('Maximum 10 images allowed at once')
      return
    }

    setIsCompressing(true)
    const newImages: Array<{ url: string; name: string; size: number; originalSize: number }> = []

    try {
      for (const file of imageFiles) {
        const originalSize = file.size
        
        // Try normal compression first
        let result = await compressImage(file, 1.5, false)
        let compressedSize = Math.round((result.dataUrl.length * 3) / 4)
        
        // If still too large, try aggressive compression
        if (compressedSize > 1.5 * 1024 * 1024) {
          console.log(`Image ${file.name} still large, applying aggressive compression...`)
          result = await compressImage(file, 1.0, true) // More aggressive
          compressedSize = Math.round((result.dataUrl.length * 3) / 4)
        }
        
        newImages.push({
          url: result.dataUrl,
          name: file.name,
          size: compressedSize,
          originalSize: originalSize
        })
      }

      setUploadedImages(prev => [...prev, ...newImages])
      
      const totalSaved = newImages.reduce((sum, img) => sum + (img.originalSize - img.size), 0)
      const totalOriginal = newImages.reduce((sum, img) => sum + img.originalSize, 0)
      const percentSaved = ((totalSaved / totalOriginal) * 100).toFixed(0)
      
      alert(
        `✅ ${newImages.length} image(s) compressed and ready!\n\n` +
        `Original size: ${(totalOriginal / 1024 / 1024).toFixed(2)} MB\n` +
        `Compressed: ${((totalOriginal - totalSaved) / 1024 / 1024).toFixed(2)} MB\n` +
        `Saved: ${percentSaved}%\n\n` +
        `You can now ask Claude to add these images to your content.`
      )
    } catch (error) {
      console.error('Compression error:', error)
      alert('Failed to compress images')
    } finally {
      setIsCompressing(false)
      // Reset input
      e.target.value = ''
    }
  }

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('audio/')) {
      alert('Please select an audio file (MP3, WAV, OGG)')
      return
    }

    // Check size (max 10MB for audio)
    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      alert(`Audio file too large: ${(file.size / 1024 / 1024).toFixed(2)} MB\n\nMaximum allowed: 10 MB\n\nPlease use a shorter audio clip or compress the file.`)
      return
    }

    setIsProcessingAudio(true)

    try {
      // Convert to data URL
      const reader = new FileReader()
      reader.readAsDataURL(file)
      
      reader.onload = () => {
        setUploadedAudio({
          url: reader.result as string,
          name: file.name,
          size: file.size
        })
        
        alert(
          `🎵 Audio uploaded successfully!\n\n` +
          `File: ${file.name}\n` +
          `Size: ${(file.size / 1024 / 1024).toFixed(2)} MB\n\n` +
          `Claude can now add this music to your site.`
        )
      }
      
      reader.onerror = () => {
        alert('Failed to read audio file')
      }
    } catch (error) {
      console.error('Audio upload error:', error)
      alert('Failed to upload audio')
    } finally {
      setIsProcessingAudio(false)
      e.target.value = ''
    }
  }

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    const videoFiles = Array.from(files).filter(file => file.type.startsWith('video/'))
    
    if (videoFiles.length === 0) {
      alert('Please select video files (MP4, WebM, MOV)')
      return
    }

    if (videoFiles.length > 5) {
      alert('Maximum 5 videos allowed at once')
      return
    }

    setIsProcessingVideo(true)
    const newVideos: Array<{ url: string; name: string; size: number }> = []
    const warnings: string[] = []

    try {
      const maxSize = 50 * 1024 * 1024 // 50MB
      
      for (const file of videoFiles) {
        let processedFile = file
        let wasCompressed = false
        
        // If video is too large, try to compress it
        if (file.size > maxSize) {
          console.log(`Video ${file.name} is ${(file.size / 1024 / 1024).toFixed(2)}MB, compressing...`)
          
          try {
            // Create video element to get dimensions
            const video = document.createElement('video')
            const videoUrl = URL.createObjectURL(file)
            video.src = videoUrl
            
            await new Promise((resolve) => {
              video.onloadedmetadata = resolve
            })
            
            // Calculate scale factor to reduce size
            const targetSize = maxSize * 0.8 // Target 80% of max size
            const scaleFactor = Math.sqrt(targetSize / file.size)
            const newWidth = Math.floor(video.videoWidth * scaleFactor)
            const newHeight = Math.floor(video.videoHeight * scaleFactor)
            
            // Use canvas to compress (reduce resolution)
            const canvas = document.createElement('canvas')
            canvas.width = Math.min(newWidth, 1280) // Max 720p width
            canvas.height = Math.min(newHeight, 720)
            
            const ctx = canvas.getContext('2d')
            if (ctx) {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
              
              // Try to convert to blob with reduced quality
              const blob = await new Promise<Blob>((resolve, reject) => {
                canvas.toBlob(
                  (b) => b ? resolve(b) : reject(new Error('Failed to compress')),
                  'image/jpeg',
                  0.7
                )
              })
              
              // If compressed version is smaller, use it
              if (blob.size < file.size) {
                processedFile = new File([blob], file.name, { type: 'video/mp4' })
                wasCompressed = true
                warnings.push(`${file.name}: Compressed from ${(file.size / 1024 / 1024).toFixed(1)}MB to ${(blob.size / 1024 / 1024).toFixed(1)}MB`)
              }
            }
            
            URL.revokeObjectURL(videoUrl)
          } catch (error) {
            console.error('Video compression failed:', error)
            // If compression fails, still try to use original if under 100MB
            if (file.size < 100 * 1024 * 1024) {
              warnings.push(`${file.name}: Could not compress, using original (${(file.size / 1024 / 1024).toFixed(1)}MB)`)
            } else {
              warnings.push(`${file.name}: Too large (${(file.size / 1024 / 1024).toFixed(1)}MB), skipped. Please use YouTube/Vimeo.`)
              continue
            }
          }
        }

        // Convert to data URL
        const reader = new FileReader()
        const dataUrl = await new Promise<string>((resolve, reject) => {
          reader.onload = () => resolve(reader.result as string)
          reader.onerror = () => reject(new Error('Failed to read video'))
          reader.readAsDataURL(processedFile)
        })

        newVideos.push({
          url: dataUrl,
          name: file.name,
          size: processedFile.size
        })
      }

      setUploadedVideos(prev => [...prev, ...newVideos])
      
      const totalSize = newVideos.reduce((sum, v) => sum + v.size, 0)
      
      let message = `🎬 ${newVideos.length} video(s) uploaded successfully!\n\n`
      message += `Total size: ${(totalSize / 1024 / 1024).toFixed(2)} MB\n\n`
      
      if (warnings.length > 0) {
        message += `📝 Processing notes:\n${warnings.join('\n')}\n\n`
      }
      
      message += `Claude can now add these videos to your site.`
      
      if (warnings.some(w => w.includes('YouTube/Vimeo'))) {
        message += `\n\n💡 For best performance with large videos, consider YouTube/Vimeo embedding.`
      }
      
      alert(message)
    } catch (error) {
      console.error('Video upload error:', error)
      alert('Failed to upload videos')
    } finally {
      setIsProcessingVideo(false)
      e.target.value = ''
    }
  }

  const handleExcelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.name.match(/\.(xlsx|xls)$/)) {
      alert('Please select an Excel file (.xlsx or .xls)')
      return
    }

    setExcelFile(file)

    const formData = new FormData()
    formData.append('file', file)
    formData.append('siteId', siteId || 'temp-' + Date.now())
    formData.append('name', file.name)

    try {
      const response = await fetch('/api/datasources', {
        method: 'PUT',
        body: formData
      })

      if (!response.ok) throw new Error('Upload failed')

      const result = await response.json()
      if (result.preview) {
        setExcelData(result.preview)
        setEnableCharts(true)
        alert(`Excel file parsed! ${result.preview.length} rows loaded. Ask Claude to create charts from this data.`)
      }
    } catch (error) {
      console.error('Excel upload error:', error)
      alert('Failed to upload Excel file')
    }
  }

  const validateHTML = (content: string) => {
    console.log('Starting validation...', { contentLength: content.length })
    setIsValidating(true)
    
    // Use setTimeout to ensure UI updates
    setTimeout(() => {
      const errors: string[] = []
      const warnings: string[] = []

      // Check if content is empty
      if (!content || content.trim().length === 0) {
        errors.push('Content is empty')
        setValidationErrors(errors)
        setValidationWarnings(warnings)
        setIsValidating(false)
        console.log('Validation complete: Empty content')
        return
      }

      // Check for basic HTML structure
      if (!content.includes('<!DOCTYPE') && !content.includes('<html')) {
        warnings.push('Missing DOCTYPE or <html> tag')
      }

      if (!content.includes('<head>')) {
        warnings.push('Missing <head> section')
      }

      if (!content.includes('<body>')) {
        errors.push('Missing <body> tag - required for HTML')
      }

      // Check for unclosed tags
      const openTags = content.match(/<([a-z][a-z0-9]*)\b[^>]*>/gi) || []
      const closeTags = content.match(/<\/([a-z][a-z0-9]*)>/gi) || []
      
      const selfClosing = ['img', 'br', 'hr', 'input', 'meta', 'link']
      const openTagNames = openTags
        .map(tag => tag.match(/<([a-z][a-z0-9]*)/i)?.[1]?.toLowerCase())
        .filter(tag => tag && !selfClosing.includes(tag))
      
      const closeTagNames = closeTags
        .map(tag => tag.match(/<\/([a-z][a-z0-9]*)/i)?.[1]?.toLowerCase())
        .filter(Boolean)

      const openCount: Record<string, number> = {}
      const closeCount: Record<string, number> = {}
      
      openTagNames.forEach(tag => {
        if (tag) openCount[tag] = (openCount[tag] || 0) + 1
      })
      
      closeTagNames.forEach(tag => {
        if (tag) closeCount[tag] = (closeCount[tag] || 0) + 1
      })

      Object.keys(openCount).forEach(tag => {
        if ((closeCount[tag] || 0) < openCount[tag]) {
          errors.push(`Unclosed <${tag}> tag (${openCount[tag]} opened, ${closeCount[tag] || 0} closed)`)
        }
      })

      // Check for common issues
      if (content.includes('undefined') || content.includes('null')) {
        warnings.push('Content contains "undefined" or "null" text')
      }

      if (content.includes('{{') || content.includes('{%')) {
        warnings.push('Content contains template syntax that may not render')
      }

      // Check for inline scripts without proper closing
      const scriptMatches = content.match(/<script[^>]*>/gi)
      const scriptCloses = content.match(/<\/script>/gi)
      if ((scriptMatches?.length || 0) !== (scriptCloses?.length || 0)) {
        errors.push('Mismatched <script> tags')
      }

      // Check for inline styles
      const styleMatches = content.match(/<style[^>]*>/gi)
      const styleCloses = content.match(/<\/style>/gi)
      if ((styleMatches?.length || 0) !== (styleCloses?.length || 0)) {
        errors.push('Mismatched <style> tags')
      }

      // Check file size
      const sizeKB = new Blob([content]).size / 1024
      if (sizeKB > 500) {
        warnings.push(`Large file size: ${sizeKB.toFixed(1)}KB (may slow page load)`)
      }

      // ===== LEGAL & RESTRICTED CONTENT CHECKS =====
      const contentLower = content.toLowerCase()
      
      // 1. Check for malicious code patterns
      const maliciousPatterns = [
        { pattern: /eval\s*\(/i, message: 'eval() function detected - security risk' },
        { pattern: /document\.write\s*\(/i, message: 'document.write() detected - can be exploited' },
        { pattern: /onclick\s*=\s*["'][^"']*window\.location/i, message: 'Suspicious redirect in onclick - potential phishing' },
        { pattern: /base64[,;]/i, message: 'Base64 encoded content - may hide malicious code' }
      ]

      maliciousPatterns.forEach(({ pattern, message }) => {
        if (pattern.test(content)) {
          errors.push(`🚨 SECURITY: ${message}`)
        }
      })

      // 1a. Check for hacking/attack patterns
      // SQL Injection patterns
      const sqlInjectionPatterns = [
        /(?:union|select|insert|update|delete|drop|create|alter)\s+(?:all|distinct|from|table|database)/gi,
        /'\s*(?:or|and)\s*'?\d+\s*=\s*\d+/gi,
        /--\s*$/gm,
        /\/\*.*?\*\//g
      ]
      
      sqlInjectionPatterns.forEach(pattern => {
        if (pattern.test(content)) {
          errors.push(`🚨 HACKING: SQL injection pattern detected - malicious database attack code`)
        }
      })

      // XSS (Cross-Site Scripting) patterns
      const xssPatterns = [
        /<script[^>]*>.*?(?:alert|prompt|confirm)\s*\(/gi,
        /javascript:\s*(?:alert|prompt|confirm)/gi,
        /on(?:load|error|click|mouseover)\s*=\s*["'].*?(?:alert|prompt|confirm|eval|document\.cookie)/gi,
        /<img[^>]*src\s*=\s*["']javascript:/gi,
        /document\.cookie/gi
      ]

      let xssCount = 0
      xssPatterns.forEach(pattern => {
        if (pattern.test(content)) {
          xssCount++
        }
      })
      
      if (xssCount > 0) {
        errors.push(`🚨 HACKING: Cross-Site Scripting (XSS) attack patterns detected - can steal user data`)
      }

      // Command injection patterns
      if (/(?:system|exec|shell_exec|passthru|popen|proc_open)\s*\(/gi.test(content)) {
        errors.push(`🚨 HACKING: Command injection pattern detected - attempts to execute system commands`)
      }

      // Path traversal attacks
      if (/\.\.\/|\.\.\\|%2e%2e%2f|%2e%2e\\/.test(content)) {
        errors.push(`🚨 HACKING: Path traversal attack pattern detected - attempts to access restricted files`)
      }

      // Check for obfuscated/minified malicious code
      const suspiciousObfuscation = [
        /(?:String\.fromCharCode|atob|unescape|decodeURI).*?\(/gi,
        /\\x[0-9a-f]{2}/gi,
        /\\u[0-9a-f]{4}/gi
      ]

      let obfuscationCount = 0
      suspiciousObfuscation.forEach(pattern => {
        const matches = content.match(pattern)
        if (matches && matches.length > 10) {
          obfuscationCount++
        }
      })

      if (obfuscationCount > 1) {
        errors.push(`🚨 HACKING: Heavily obfuscated code detected - may hide malicious payload`)
      }

      // Check for cryptocurrency mining scripts
      const cryptoMinerDomains = ['coinhive', 'crypto-loot', 'jsecoin', 'coin-hive', 'cryptonight', 'minero.cc', 'webminepool']
      const hasCryptoMiner = cryptoMinerDomains.some(domain => contentLower.includes(domain))
      if (hasCryptoMiner) {
        errors.push(`🚨 MALWARE: Cryptocurrency mining script detected - unauthorized use of visitor CPU`)
      }

      // Check for keylogger patterns
      if (/onkeypress|onkeydown|onkeyup/gi.test(content) && /send|post|ajax|fetch/gi.test(content)) {
        const keyloggerLikelihood = (content.match(/onkey(?:press|down|up)/gi) || []).length
        if (keyloggerLikelihood > 5) {
          errors.push(`🚨 MALWARE: Keylogger-like behavior detected - may capture user input`)
        }
      }

      // Check for clickjacking attempts
      if (/<iframe[^>]*style=["'][^"']*(?:opacity:\s*0|visibility:\s*hidden|display:\s*none)[^"']*["']/gi.test(content)) {
        warnings.push(`⚠️ SECURITY: Hidden iframe detected - potential clickjacking attempt`)
      }

      // Check for suspicious external scripts
      const scriptSrcMatches = content.match(/<script[^>]*src=["']([^"']+)["'][^>]*>/gi) || []
      scriptSrcMatches.forEach(script => {
        const srcMatch = script.match(/src=["']([^"']+)["']/)
        if (srcMatch) {
          const src = srcMatch[1].toLowerCase()
          
          // Check for suspicious TLDs
          const suspiciousTLDs = ['.tk', '.ml', '.ga', '.cf', '.gq', '.ru', '.cn']
          if (suspiciousTLDs.some(tld => src.includes(tld))) {
            warnings.push(`⚠️ SECURITY: Script from suspicious domain - ${src.substring(0, 50)}...`)
          }

          // Check for IP address URLs
          if (/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/.test(src)) {
            errors.push(`🚨 SECURITY: Script loaded from IP address - ${src} - likely malicious`)
          }

          // Check for data URIs in script src
          if (src.startsWith('data:')) {
            errors.push(`🚨 SECURITY: Script with data URI detected - can hide malicious code`)
          }
        }
      })

      // Check for form hijacking
      const formMatches = content.match(/<form[^>]*>/gi) || []
      formMatches.forEach(form => {
        const actionMatch = form.match(/action=["']([^"']+)["']/)
        if (actionMatch) {
          const action = actionMatch[1].toLowerCase()
          if (action.includes('bit.ly') || action.includes('tinyurl') || action.includes('goo.gl')) {
            warnings.push(`⚠️ PHISHING: Form submits to URL shortener - may be phishing attempt`)
          }
        }
      })

      // Check for drive-by download attempts
      if (/<a[^>]*download[^>]*href=["'][^"']*\.(?:exe|bat|cmd|sh|scr|vbs|ps1)["']/gi.test(content)) {
        errors.push(`🚨 MALWARE: Executable file download link detected - drive-by download attack`)
      }

      // Check for excessive redirects (cloaking)
      const metaRefreshCount = (content.match(/<meta[^>]*http-equiv=["']refresh["'][^>]*>/gi) || []).length
      if (metaRefreshCount > 2) {
        errors.push(`🚨 HACKING: Multiple meta refresh redirects - cloaking/phishing technique`)
      }

      // Check for DNS rebinding attempts
      if (/localhost|127\.0\.0\.1|0\.0\.0\.0|::1/gi.test(content) && /<script|<iframe/gi.test(content)) {
        warnings.push(`⚠️ SECURITY: Local host references with scripts - potential DNS rebinding attack`)
      }

      // Check for web shell patterns
      if (/(?:system|passthru|shell_exec|exec|popen|proc_open|base64_decode).*?\$/gi.test(content)) {
        errors.push(`🚨 HACKING: Web shell pattern detected - backdoor access attempt`)
      }

      // 1b. Check embedded content (iframes for videos/documents)
      const iframeMatches = content.match(/<iframe[^>]*src=["']([^"']+)["'][^>]*>/gi) || []
      const allowedEmbedDomains = [
        // Video platforms
        'youtube.com', 'youtu.be', 'youtube-nocookie.com',
        'vimeo.com', 'player.vimeo.com',
        'dailymotion.com', 'dai.ly',
        'wistia.com', 'wistia.net',
        'vidyard.com',
        'brightcove.com', 'brightcove.net',
        'jwplayer.com',
        'kaltura.com',
        // Document platforms
        'docs.google.com', 'drive.google.com',
        'onedrive.live.com', 'sharepoint.com',
        'dropbox.com',
        'scribd.com',
        'issuu.com',
        'slideshare.net',
        'documentcloud.org',
        'box.com',
        'docdroid.net',
        // Maps & other safe embeds
        'google.com/maps',
        'openstreetmap.org',
        'spotify.com',
        'soundcloud.com',
        'codepen.io',
        'jsfiddle.net',
        'github.com'
      ]

      iframeMatches.forEach(iframe => {
        const srcMatch = iframe.match(/src=["']([^"']+)["']/)
        if (srcMatch) {
          const src = srcMatch[1].toLowerCase()
          const isAllowed = allowedEmbedDomains.some(domain => src.includes(domain))
          
          if (!isAllowed) {
            errors.push(`🚨 SECURITY: Suspicious iframe from untrusted source - ${src.substring(0, 50)}...`)
          }
        }
      })

      // 1c. Check for embedded PDFs and documents
      const embedMatches = content.match(/<embed[^>]*src=["']([^"']+)["'][^>]*>/gi) || []
      const objectMatches = content.match(/<object[^>]*data=["']([^"']+)["'][^>]*>/gi) || []
      
      const allEmbeds = embedMatches.concat(objectMatches)
      allEmbeds.forEach(tag => {
        const srcMatch = tag.match(/(?:src|data)=["']([^"']+)["']/)
        if (srcMatch) {
          const src = srcMatch[1].toLowerCase()
          if (src.endsWith('.exe') || src.endsWith('.bat') || src.endsWith('.sh') || src.endsWith('.dll')) {
            errors.push(`🚨 SECURITY: Executable file embedded - ${src}`)
          }
          if (!src.startsWith('http') && !src.startsWith('/')) {
            warnings.push(`⚠️ EMBED: Relative path in embed - verify file location: ${src}`)
          }
        }
      })

      // 1d. Validate video/document embed sizes and attributes
      if (iframeMatches.length > 10) {
        warnings.push(`⚠️ PERFORMANCE: ${iframeMatches.length} iframes detected - may slow page load`)
      }

      // Check for iframes without title attribute (accessibility issue)
      const iframesWithoutTitle = iframeMatches.filter(iframe => !iframe.includes('title='))
      if (iframesWithoutTitle.length > 0) {
        warnings.push(`⚠️ ACCESSIBILITY: ${iframesWithoutTitle.length} iframe(s) missing title attribute`)
      }

      // 1e. Check images for privacy and compliance issues
      const imgMatches = content.match(/<img[^>]*src=["']([^"']+)["'][^>]*>/gi) || []
      
      if (imgMatches.length > 0) {
        const trustedImageDomains = [
          // Stock photo sites
          'unsplash.com', 'pexels.com', 'pixabay.com', 'freepik.com', 'shutterstock.com',
          'istockphoto.com', 'gettyimages.com', 'adobestock.com', 'stocksy.com',
          // CDN/hosting
          'cloudinary.com', 'imgix.net', 'cloudfront.net', 's3.amazonaws.com',
          'imgur.com', 'postimg.cc',
          // Icon/placeholder services
          'placeholder.com', 'via.placeholder.com', 'placehold.co', 'picsum.photos',
          'ui-avatars.com', 'gravatar.com'
        ]

        let personalPhotoCount = 0
        let imagesWithoutAlt = 0
        
        imgMatches.forEach(img => {
          const srcMatch = img.match(/src=["']([^"']+)["']/)
          const altMatch = img.match(/alt=["']([^"']*)["']/)
          
          if (srcMatch) {
            const src = srcMatch[1].toLowerCase()
            const isFromTrustedSource = trustedImageDomains.some(domain => src.includes(domain))
            
            // Check for personal/uploaded photos (not from stock sites)
            if (!isFromTrustedSource && (src.includes('/upload') || src.includes('/user') || src.includes('/profile') || src.startsWith('data:image'))) {
              personalPhotoCount++
            }

            // Check for images from social media (privacy concern)
            if (src.includes('facebook.com') || src.includes('instagram.com') || src.includes('twitter.com') || src.includes('tiktok.com')) {
              warnings.push(`⚠️ PRIVACY: Social media image detected - ensure you have permission to use`)
            }

            // Check for base64 encoded images (might hide content)
            if (src.startsWith('data:image')) {
              warnings.push(`⚠️ PRIVACY: Base64 encoded image detected - content cannot be verified`)
            }
          }

          // Check for missing alt text (accessibility + context issue)
          if (!altMatch || altMatch[1].trim() === '') {
            imagesWithoutAlt++
          }
        })

        // Warn about personal photos
        if (personalPhotoCount > 0) {
          warnings.push(`⚠️ PRIVACY: ${personalPhotoCount} potentially personal photo(s) detected - ensure you have consent from people in images before publishing`)
        }

        // Warn about accessibility
        if (imagesWithoutAlt > 0) {
          warnings.push(`⚠️ ACCESSIBILITY: ${imagesWithoutAlt} image(s) missing alt text - required for screen readers and SEO`)
        }

        // General privacy warning if many images
        if (imgMatches.length > 5) {
          warnings.push(`⚠️ GDPR/PRIVACY: ${imgMatches.length} images detected - ensure all photos comply with privacy laws and you have rights/consent to publish`)
        }
      }

      // 1f. Check for personal data in content
      const personalDataPatterns = [
        { pattern: /\b\d{3}[-.\s]?\d{2}[-.\s]?\d{4}\b/g, type: 'Social Security Number' },
        { pattern: /\b\d{16}\b/g, type: 'Credit Card Number' },
        { pattern: /\b[A-Z]{2}\d{6,9}\b/g, type: 'Passport Number' },
        { pattern: /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/g, type: 'Phone Number (if excessive)' }
      ]

      personalDataPatterns.forEach(({ pattern, type }) => {
        const matches = content.match(pattern)
        if (matches && matches.length > 0) {
          if (type.includes('Card') || type.includes('Security') || type.includes('Passport')) {
            errors.push(`🚨 PRIVACY: Potential ${type} detected - NEVER publish personal identification data`)
          } else if (matches.length > 10) {
            warnings.push(`⚠️ PRIVACY: Multiple ${type}s detected - ensure consent for publishing personal contact info`)
          }
        }
      })

      // 2. Check for adult/NSFW content keywords
      const adultKeywords = ['porn', 'xxx', 'sex shop', 'adult content', 'escort', '18+', 'nsfw']
      const foundAdultKeywords = adultKeywords.filter(keyword => contentLower.includes(keyword))
      if (foundAdultKeywords.length > 0) {
        errors.push(`🚨 RESTRICTED: Adult content detected (${foundAdultKeywords.join(', ')}) - may violate terms`)
      }

      // 3. Check for illegal gambling/betting
      const gamblingKeywords = ['online casino', 'slot machine', 'poker online', 'sports betting', 'bet now', 'gambling site']
      const foundGamblingKeywords = gamblingKeywords.filter(keyword => contentLower.includes(keyword))
      if (foundGamblingKeywords.length > 0) {
        warnings.push(`⚠️ LEGAL: Gambling content detected (${foundGamblingKeywords.join(', ')}) - check local regulations`)
      }

      // 4. Check for drug-related content
      const drugKeywords = ['buy drugs', 'sell drugs', 'online pharmacy', 'prescription without', 'cheap pills']
      const foundDrugKeywords = drugKeywords.filter(keyword => contentLower.includes(keyword))
      if (foundDrugKeywords.length > 0) {
        errors.push(`🚨 ILLEGAL: Drug-related content detected (${foundDrugKeywords.join(', ')}) - illegal in most jurisdictions`)
      }

      // 5. Check for phishing indicators
      const phishingPatterns = [
        { pattern: /verify\s+your\s+account/i, keyword: 'account verification' },
        { pattern: /suspended\s+account/i, keyword: 'account suspended' },
        { pattern: /confirm\s+your\s+identity/i, keyword: 'identity confirmation' },
        { pattern: /update\s+payment\s+method/i, keyword: 'payment update' },
        { pattern: /click\s+here\s+immediately/i, keyword: 'urgent action required' }
      ]
      
      const foundPhishing = phishingPatterns.filter(({ pattern }) => pattern.test(content))
      if (foundPhishing.length > 2) {
        warnings.push(`⚠️ PHISHING: Multiple phishing indicators detected - content may be flagged as scam`)
      }

      // 6. Check for copyright violations
      const copyrightKeywords = ['download movie', 'free download', 'cracked software', 'torrent', 'pirated']
      const foundCopyrightKeywords = copyrightKeywords.filter(keyword => contentLower.includes(keyword))
      if (foundCopyrightKeywords.length > 0) {
        errors.push(`🚨 COPYRIGHT: Piracy-related content detected (${foundCopyrightKeywords.join(', ')}) - may result in DMCA takedown`)
      }

      // 7. Check for hate speech indicators
      const hateSpeechKeywords = ['hate group', 'white supremacy', 'nazi', 'terrorist', 'kill all']
      const foundHateSpeechKeywords = hateSpeechKeywords.filter(keyword => contentLower.includes(keyword))
      if (foundHateSpeechKeywords.length > 0) {
        errors.push(`🚨 ILLEGAL: Hate speech detected - violates laws in many countries`)
      }

      // 8. Check for suspicious external links
      const suspiciousLinks = content.match(/href=["'](https?:\/\/[^"']+)["']/gi) || []
      const ipLinks = suspiciousLinks.filter(link => /\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/.test(link))
      if (ipLinks.length > 0) {
        warnings.push(`⚠️ SUSPICIOUS: Links to IP addresses detected - may indicate malicious intent`)
      }

      // 9. Check for financial scams
      const scamKeywords = ['get rich quick', 'guaranteed profit', 'investment opportunity', 'double your money', 'no risk investment']
      const foundScamKeywords = scamKeywords.filter(keyword => contentLower.includes(keyword))
      if (foundScamKeywords.length > 1) {
        warnings.push(`⚠️ SCAM: Financial scam indicators detected (${foundScamKeywords.join(', ')})`)
      }

      // 10. Check for weapons/explosives content
      const weaponsKeywords = ['buy gun', 'explosives for sale', 'homemade bomb', 'weapon dealer']
      const foundWeaponsKeywords = weaponsKeywords.filter(keyword => contentLower.includes(keyword))
      if (foundWeaponsKeywords.length > 0) {
        errors.push(`🚨 ILLEGAL: Weapons/explosives content detected - illegal in most jurisdictions`)
      }

      console.log('Validation complete:', { errors: errors.length, warnings: warnings.length })
      setValidationErrors(errors)
      setValidationWarnings(warnings)
      setIsValidating(false)
    }, 100)
  }

  const handleSave = async () => {
    if (!siteName || !hostname) {
      alert('Please enter site name and hostname')
      return
    }

    // Check content size before saving
    const MAX_SIZE = 10 * 1024 * 1024 // 10MB
    let contentToSave = htmlContent
    let contentSize = new Blob([contentToSave]).size
    
    if (contentSize > MAX_SIZE) {
      // Try to minify HTML to reduce size
      console.log('Content too large, minifying...')
      
      // Simple minification: remove comments, extra whitespace
      contentToSave = contentToSave
        .replace(/<!--[\s\S]*?-->/g, '') // Remove HTML comments
        .replace(/\/\*[\s\S]*?\*\//g, '') // Remove CSS comments
        .replace(/\/\/.*$/gm, '') // Remove JS single-line comments
        .replace(/\s+/g, ' ') // Replace multiple spaces with single space
        .replace(/>\s+</g, '><') // Remove spaces between tags
        .trim()
      
      contentSize = new Blob([contentToSave]).size
      
      if (contentSize > MAX_SIZE) {
        alert(
          `⚠️ Site content is still too large after minification!\n\n` +
          `Current size: ${(contentSize / 1024 / 1024).toFixed(2)} MB\n` +
          `Maximum allowed: ${MAX_SIZE / 1024 / 1024} MB\n\n` +
          `Please reduce content by:\n` +
          `• Using external image hosting (Imgur, Cloudinary)\n` +
          `• Removing unnecessary embedded content\n` +
          `• Using YouTube/Vimeo for videos\n` +
          `• Splitting into multiple pages`
        )
        return
      } else {
        alert(
          `✅ Content auto-minified!\n\n` +
          `Reduced from ${(new Blob([htmlContent]).size / 1024 / 1024).toFixed(2)} MB to ${(contentSize / 1024 / 1024).toFixed(2)} MB\n\n` +
          `Removed comments and extra whitespace.`
        )
      }
    }
    
    // Show warning if content is getting large (above 5MB)
    if (contentSize > 5 * 1024 * 1024 && contentSize <= MAX_SIZE) {
      const sizeMB = (contentSize / 1024 / 1024).toFixed(2)
      const proceed = confirm(
        `⚠️ Large Content Warning\n\n` +
        `Your site is ${sizeMB} MB (limit: 10 MB)\n\n` +
        `Large sites may:\n` +
        `• Load slowly for visitors\n` +
        `• Use more bandwidth\n` +
        `• Be harder to edit\n\n` +
        `Continue saving?`
      )
      if (!proceed) return
    }

    // Validate before saving
    validateHTML(htmlContent)
    
    // Check validation results
    if (validationErrors.length > 0) {
      const proceed = confirm(
        `Found ${validationErrors.length} error(s):\n\n${validationErrors.join('\n')}\n\nSave anyway?`
      )
      if (!proceed) return
    } else if (validationWarnings.length > 0) {
      const proceed = confirm(
        `Found ${validationWarnings.length} warning(s):\n\n${validationWarnings.join('\n')}\n\nContinue saving?`
      )
      if (!proceed) return
    }

    try {
      const response = await fetch('/api/sites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: siteName,
          hostname,
          htmlContent: contentToSave,
          templateId: templateId || undefined,
          siteId: siteId || undefined
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to save site')
      }

      alert(`Site saved successfully! You can view it at /sites/${hostname}`)
      
      setTimeout(() => {
        router.push('/dashboard')
      }, 1000)
    } catch (error) {
      console.error('Error:', error)
      alert(error instanceof Error ? error.message : 'Failed to save site')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute w-96 h-96 bg-purple-500/20 rounded-full blur-3xl -top-48 -left-48 animate-pulse"></div>
        <div className="absolute w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl top-1/2 -right-48 animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute w-96 h-96 bg-pink-500/20 rounded-full blur-3xl -bottom-48 left-1/3 animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Futuristic nav */}
      <nav className="relative backdrop-blur-xl bg-slate-900/60 border-b border-cyan-500/30 shadow-lg shadow-cyan-500/10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <Link href="/" className="text-2xl font-black bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent hover:scale-105 transition-transform">
              ⚡ FUTURE BUILDER
            </Link>
            <div className="flex gap-6 items-center">
              <Link href="/templates" className="text-cyan-300 hover:text-cyan-100 transition-colors font-medium">Templates</Link>
              <Link href="/demo/advanced" className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:shadow-lg hover:shadow-purple-500/50 transition-all font-medium">
                🚀 Demo
              </Link>
              <Link href="/pricing" className="text-cyan-300 hover:text-cyan-100 transition-colors font-medium">Pricing</Link>
              <Link href="/dashboard" className="px-4 py-2 bg-cyan-500/20 border border-cyan-500/50 text-cyan-300 rounded-lg hover:bg-cyan-500/30 transition-all font-medium">
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-6 py-12 relative z-10">
        <div className="flex items-center gap-4 mb-10">
          <div className="w-1 h-16 bg-gradient-to-b from-cyan-400 to-purple-600 rounded-full"></div>
          <h1 className="text-5xl font-black bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">
            AI-Powered Editor
          </h1>
        </div>
        
        {/* Claude AI Editor Card */}
        <div className="backdrop-blur-xl bg-slate-900/60 rounded-2xl border border-purple-500/30 shadow-2xl shadow-purple-500/20 p-8 mb-8 hover:border-purple-400/50 transition-all">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <span className="text-2xl">✨</span>
            </div>
            <h2 className="text-2xl font-bold text-transparent bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text">
              Claude AI Editor
            </h2>
          </div>
          
          {/* Advanced Features */}
          <div className="mb-6 pb-6 border-b border-cyan-500/20">
            <label className="block text-sm font-bold text-cyan-300 mb-4 uppercase tracking-wider">
              🚀 Advanced Features
            </label>
            <div className="grid grid-cols-3 gap-4">
              <label className="group relative cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableMultiPage}
                  onChange={(e) => setEnableMultiPage(e.target.checked)}
                  className="peer sr-only"
                  disabled={loading}
                />
                <div className="h-full px-4 py-3 rounded-xl border-2 border-slate-700/50 bg-slate-800/50 peer-checked:border-cyan-500 peer-checked:bg-cyan-500/10 peer-checked:shadow-lg peer-checked:shadow-cyan-500/30 transition-all group-hover:border-cyan-500/50 backdrop-blur">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">🗂️</span>
                    <span className="text-sm font-medium text-slate-200">Multi-Page Site</span>
                  </div>
                </div>
              </label>
              <label className="group relative cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableCharts}
                  onChange={(e) => setEnableCharts(e.target.checked)}
                  className="peer sr-only"
                  disabled={loading}
                />
                <div className="h-full px-4 py-3 rounded-xl border-2 border-slate-700/50 bg-slate-800/50 peer-checked:border-purple-500 peer-checked:bg-purple-500/10 peer-checked:shadow-lg peer-checked:shadow-purple-500/30 transition-all group-hover:border-purple-500/50 backdrop-blur">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">📊</span>
                    <span className="text-sm font-medium text-slate-200">Charts & Graphs</span>
                  </div>
                </div>
              </label>
              <label className="group relative cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableExternalAPI}
                  onChange={(e) => setEnableExternalAPI(e.target.checked)}
                  className="peer sr-only"
                  disabled={loading}
                />
                <div className="h-full px-4 py-3 rounded-xl border-2 border-slate-700/50 bg-slate-800/50 peer-checked:border-pink-500 peer-checked:bg-pink-500/10 peer-checked:shadow-lg peer-checked:shadow-pink-500/30 transition-all group-hover:border-pink-500/50 backdrop-blur">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">🌐</span>
                    <span className="text-sm font-medium text-slate-200">External APIs</span>
                  </div>
                </div>
              </label>
            </div>
            <p className="text-xs text-cyan-400/60 mt-3 ml-1">Enable advanced features to generate multi-page sites, data visualizations, or API integrations</p>
          </div>
          
          {/* Image Upload */}
          <div className="mb-6 pb-6 border-b border-cyan-500/20">
            <label className="block text-sm font-bold text-cyan-300 mb-3 uppercase tracking-wider">
              📷 Upload Images {uploadedImages.length > 0 && `(${uploadedImages.length})`}
            </label>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex-1 relative group">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    disabled={loading || isCompressing}
                  />
                  <div className="px-4 py-3 rounded-xl border-2 border-dashed border-slate-600 bg-slate-800/50 backdrop-blur group-hover:border-cyan-500/50 group-hover:bg-slate-800/80 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-300">
                        {isCompressing ? '🔄 Compressing images...' : '📤 Click to upload multiple images (max 10)'}
                      </span>
                      {!isCompressing && (
                        <span className="text-xs text-cyan-400/60">Auto-compressed to save space</span>
                      )}
                    </div>
                  </div>
                </div>
                {uploadedImageUrl && (
                  <div className="flex items-center gap-3 px-4 py-2 bg-green-500/10 border border-green-500/30 rounded-lg backdrop-blur">
                    <span className="text-sm text-green-400 font-medium">✓ Legacy URL</span>
                    <button onClick={() => setUploadedImageUrl('')} className="text-xs text-red-400 hover:text-red-300 transition-colors font-medium">
                      Clear
                    </button>
                  </div>
                )}
              </div>
              
              {/* Show uploaded images */}
              {uploadedImages.length > 0 && (
                <div className="mt-4">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {uploadedImages.map((img, idx) => (
                      <div key={idx} className="relative group backdrop-blur-xl bg-slate-800/60 rounded-xl border border-cyan-500/30 p-3 hover:border-cyan-400/50 transition-all">
                        <img 
                          src={img.url} 
                          alt={img.name}
                          className="w-full h-32 object-cover rounded-lg mb-2"
                        />
                        <div className="space-y-1">
                          <p className="text-xs text-slate-300 truncate font-medium">{img.name}</p>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-cyan-400">
                              {(img.size / 1024).toFixed(0)} KB
                            </span>
                            <span className="text-xs text-green-400">
                              ↓ {(((img.originalSize - img.size) / img.originalSize) * 100).toFixed(0)}%
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => setUploadedImages(prev => prev.filter((_, i) => i !== idx))}
                          className="absolute top-1 right-1 w-6 h-6 bg-red-500/80 hover:bg-red-500 text-white rounded-full text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <p className="text-xs text-cyan-400/60">
                      💡 Claude can now use these compressed images in your site
                    </p>
                    <button
                      onClick={() => setUploadedImages([])}
                      className="text-xs text-red-400 hover:text-red-300 transition-colors font-medium"
                    >
                      Clear All
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Excel Upload */}
          <div className="mb-6 pb-6 border-b border-cyan-500/20">
            <label className="block text-sm font-bold text-cyan-300 mb-3 uppercase tracking-wider">
              📊 Upload Excel Data
            </label>
            <div className="flex items-center gap-4">
              <div className="flex-1 relative group">
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleExcelUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  disabled={loading}
                />
                <div className="px-4 py-3 rounded-xl border-2 border-dashed border-slate-600 bg-slate-800/50 backdrop-blur group-hover:border-purple-500/50 group-hover:bg-slate-800/80 transition-all">
                  <span className="text-sm text-slate-300">Click to upload Excel file</span>
                </div>
              </div>
              {excelFile && (
                <div className="flex items-center gap-3 px-4 py-2 bg-purple-500/10 border border-purple-500/30 rounded-lg backdrop-blur">
                  <span className="text-sm text-purple-400 font-medium">✓ {excelData.length} rows</span>
                  <button onClick={() => { setExcelFile(null); setExcelData([]) }} className="text-xs text-red-400 hover:text-red-300 transition-colors font-medium">
                    Clear
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Audio Upload */}
          <div className="mb-6 pb-6 border-b border-cyan-500/20">
            <label className="block text-sm font-bold text-cyan-300 mb-3 uppercase tracking-wider">
              🎵 Background Music
            </label>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex-1 relative group">
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={handleAudioUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    disabled={loading || isProcessingAudio}
                  />
                  <div className="px-4 py-3 rounded-xl border-2 border-dashed border-slate-600 bg-slate-800/50 backdrop-blur group-hover:border-pink-500/50 group-hover:bg-slate-800/80 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-300">
                        {isProcessingAudio ? '🔄 Processing audio...' : '🎵 Upload music (MP3, WAV, OGG - max 10MB)'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              {uploadedAudio && (
                <div className="backdrop-blur-xl bg-slate-800/60 rounded-xl border border-pink-500/30 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">🎵</span>
                      <div>
                        <p className="text-sm text-slate-300 font-medium">{uploadedAudio.name}</p>
                        <p className="text-xs text-pink-400">{(uploadedAudio.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setUploadedAudio(null)}
                      className="text-xs text-red-400 hover:text-red-300 transition-colors font-medium px-3 py-1 bg-red-500/10 rounded-lg"
                    >
                      Remove
                    </button>
                  </div>
                  <audio src={uploadedAudio.url} controls className="w-full h-8" />
                  <p className="text-xs text-pink-400/60 mt-2">💡 Claude will add this music to auto-play when site loads</p>
                </div>
              )}
            </div>
          </div>

          {/* Video Upload */}
          <div className="mb-6 pb-6 border-b border-cyan-500/20">
            <label className="block text-sm font-bold text-cyan-300 mb-3 uppercase tracking-wider">
              🎬 Upload Videos {uploadedVideos.length > 0 && `(${uploadedVideos.length})`}
            </label>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex-1 relative group">
                  <input
                    type="file"
                    accept="video/*"
                    multiple
                    onChange={handleVideoUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    disabled={loading || isProcessingVideo}
                  />
                  <div className="px-4 py-3 rounded-xl border-2 border-dashed border-slate-600 bg-slate-800/50 backdrop-blur group-hover:border-purple-500/50 group-hover:bg-slate-800/80 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-300">
                        {isProcessingVideo ? '🔄 Processing videos...' : '🎬 Upload videos (MP4, WebM, MOV - max 50MB each, 5 videos)'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              {uploadedVideos.length > 0 && (
                <div className="mt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {uploadedVideos.map((video, idx) => (
                      <div key={idx} className="relative group backdrop-blur-xl bg-slate-800/60 rounded-xl border border-purple-500/30 p-4 hover:border-purple-400/50 transition-all">
                        <video 
                          src={video.url} 
                          controls 
                          className="w-full h-48 object-cover rounded-lg mb-3 bg-black"
                        />
                        <div className="flex items-center justify-between">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-slate-300 truncate font-medium">{video.name}</p>
                            <p className="text-xs text-purple-400">{(video.size / 1024 / 1024).toFixed(2)} MB</p>
                          </div>
                          <button
                            onClick={() => setUploadedVideos(prev => prev.filter((_, i) => i !== idx))}
                            className="ml-3 px-3 py-1 text-xs text-red-400 hover:text-red-300 bg-red-500/10 rounded-lg transition-colors font-medium"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <p className="text-xs text-purple-400/60">
                      💡 Claude will add these videos with HTML5 player controls
                    </p>
                    <button
                      onClick={() => setUploadedVideos([])}
                      className="text-xs text-red-400 hover:text-red-300 transition-colors font-medium"
                    >
                      Clear All
                    </button>
                  </div>
                </div>
              )}
              
              <div className="backdrop-blur-xl bg-cyan-500/5 rounded-xl border border-cyan-500/20 p-4">
                <p className="text-xs text-cyan-300 mb-2 font-medium">💡 Video Tips:</p>
                <ul className="text-xs text-cyan-400/80 space-y-1 ml-4 list-disc">
                  <li>Keep videos under 50MB for best performance</li>
                  <li>For larger videos, use YouTube/Vimeo embedding instead</li>
                  <li>MP4 format has best browser compatibility</li>
                  <li>Videos are stored inline (no external hosting needed)</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Text-to-Speech */}
          <div className="mb-6 pb-6 border-b border-cyan-500/20">
            <label className="block text-sm font-bold text-cyan-300 mb-3 uppercase tracking-wider">
              🔊 Text-to-Speech Welcome Message
            </label>
            <div className="space-y-4">
              <textarea
                placeholder="Enter text to be read aloud when site loads...&#10;&#10;Example: 'Welcome to our website! We're glad you're here. Take a look around and discover our amazing products.'"
                value={textToSpeech}
                onChange={(e) => setTextToSpeech(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 border-2 border-slate-700/50 rounded-xl text-slate-200 bg-slate-800/50 backdrop-blur placeholder:text-slate-500 focus:outline-none focus:border-pink-500 focus:ring-4 focus:ring-pink-500/20 transition-all font-sans text-sm"
                disabled={loading}
              />
              
              {textToSpeech && (
                <div className="flex items-center gap-4">
                  <div className="flex-1 flex items-center gap-6">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="ttsVoice"
                        value="female"
                        checked={ttsVoice === 'female'}
                        onChange={(e) => setTtsVoice('female')}
                        className="w-4 h-4 text-pink-500 focus:ring-pink-500"
                      />
                      <span className="text-sm text-slate-300">👩 Female Voice</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="ttsVoice"
                        value="male"
                        checked={ttsVoice === 'male'}
                        onChange={(e) => setTtsVoice('male')}
                        className="w-4 h-4 text-cyan-500 focus:ring-cyan-500"
                      />
                      <span className="text-sm text-slate-300">👨 Male Voice</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={ttsAutoPlay}
                        onChange={(e) => setTtsAutoPlay(e.target.checked)}
                        className="w-4 h-4 text-purple-500 rounded focus:ring-purple-500"
                      />
                      <span className="text-sm text-slate-300">🔊 Auto-play</span>
                    </label>
                  </div>
                  <button
                    onClick={() => setTextToSpeech('')}
                    className="text-xs text-red-400 hover:text-red-300 transition-colors font-medium"
                  >
                    Clear
                  </button>
                </div>
              )}
              
              <p className="text-xs text-pink-400/60">💡 Uses browser's built-in speech synthesis - works on all devices!</p>
            </div>
          </div>
          
          {/* Instructions */}
          <div className="space-y-4">
            <textarea
              placeholder="Enter detailed instructions...&#10;&#10;Examples:&#10;• 'Create a 5-page business website with home, about, services, portfolio, and contact pages'&#10;• 'Generate dashboard with bar chart for sales and pie chart for categories using my Excel data'&#10;• 'Build weather app that fetches data from OpenWeather API'"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              rows={5}
              className="w-full px-5 py-4 border-2 border-slate-700/50 rounded-xl text-slate-200 bg-slate-800/50 backdrop-blur placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/20 transition-all disabled:opacity-50 font-mono text-sm"
              disabled={loading}
            />
            <button
              onClick={handleEditWithClaude}
              disabled={loading}
              className="w-full px-8 py-4 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 text-white rounded-xl hover:shadow-2xl hover:shadow-purple-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-bold text-lg relative overflow-hidden group"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                {loading ? (
                  <>
                    <span className="animate-spin">⚡</span>
                    <span>Generating with AI...</span>
                  </>
                ) : (
                  <>
                    <span>✨</span>
                    <span>Generate with Claude AI</span>
                  </>
                )}
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </button>
          </div>

          {/* Active Features Badge */}
          {(enableMultiPage || enableCharts || enableExternalAPI || excelData.length > 0) && (
            <div className="mt-6 p-4 bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-pink-500/10 rounded-xl border border-cyan-500/30 backdrop-blur">
              <p className="text-sm font-bold text-cyan-300 mb-3 uppercase tracking-wider">Active Features:</p>
              <div className="flex flex-wrap gap-2">
                {enableMultiPage && (
                  <span className="px-3 py-1 bg-cyan-500/20 border border-cyan-500/50 text-cyan-200 text-xs rounded-lg font-medium backdrop-blur">
                    🗂️ Multi-Page
                  </span>
                )}
                {enableCharts && (
                  <span className="px-3 py-1 bg-purple-500/20 border border-purple-500/50 text-purple-200 text-xs rounded-lg font-medium backdrop-blur">
                    📊 Charts
                  </span>
                )}
                {enableExternalAPI && (
                  <span className="px-3 py-1 bg-pink-500/20 border border-pink-500/50 text-pink-200 text-xs rounded-lg font-medium backdrop-blur">
                    🌐 External API
                  </span>
                )}
                {excelData.length > 0 && (
                  <span className="px-3 py-1 bg-orange-500/20 border border-orange-500/50 text-orange-200 text-xs rounded-lg font-medium backdrop-blur">
                    📈 Excel Data ({excelData.length} rows)
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Validation Results - Futuristic Style */}
        {(isValidating || validationErrors.length > 0 || validationWarnings.length > 0 || (validationErrors.length === 0 && validationWarnings.length === 0 && !isValidating && htmlContent.length > 0)) && (
          <div className="backdrop-blur-xl bg-slate-900/60 rounded-2xl border border-cyan-500/30 shadow-2xl shadow-cyan-500/20 p-8 mb-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center">
                <span className="text-2xl">🔍</span>
              </div>
              <h2 className="text-2xl font-bold text-transparent bg-gradient-to-r from-cyan-300 to-blue-300 bg-clip-text">
                Validation Results
              </h2>
            </div>
            
            {isValidating && (
              <div className="p-6 bg-cyan-500/10 border-l-4 border-cyan-500 rounded-xl backdrop-blur">
                <div className="flex items-center">
                  <span className="text-cyan-400 font-bold text-2xl mr-3 animate-pulse">⏳</span>
                  <span className="text-cyan-200 font-medium text-lg">Validating HTML...</span>
                </div>
              </div>
            )}
            
            {!isValidating && validationErrors.length > 0 && (
              <div className="mb-4 p-6 bg-red-500/10 border-l-4 border-red-500 rounded-xl backdrop-blur">
                <div className="flex items-start">
                  <span className="text-red-400 font-bold text-2xl mr-3">❌</span>
                  <div className="flex-1">
                    <h3 className="font-bold text-red-300 mb-3 text-lg">Errors ({validationErrors.length})</h3>
                    <ul className="space-y-2">
                      {validationErrors.map((error, i) => (
                        <li key={i} className="text-sm text-red-200/90 leading-relaxed">• {error}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
            
            {!isValidating && validationWarnings.length > 0 && (
              <div className="p-6 bg-yellow-500/10 border-l-4 border-yellow-500 rounded-xl backdrop-blur">
                <div className="flex items-start">
                  <span className="text-yellow-400 font-bold text-2xl mr-3">⚠️</span>
                  <div className="flex-1">
                    <h3 className="font-bold text-yellow-300 mb-3 text-lg">Warnings ({validationWarnings.length})</h3>
                    <ul className="space-y-2">
                      {validationWarnings.map((warning, i) => (
                        <li key={i} className="text-sm text-yellow-200/90 leading-relaxed">• {warning}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {!isValidating && validationErrors.length === 0 && validationWarnings.length === 0 && htmlContent.length > 0 && (
              <div className="p-6 bg-green-500/10 border-l-4 border-green-500 rounded-xl backdrop-blur">
                <div className="flex items-center">
                  <span className="text-green-400 font-bold text-2xl mr-3">✓</span>
                  <span className="text-green-200 font-medium text-lg">No issues found! Content looks good.</span>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="backdrop-blur-xl bg-slate-900/60 rounded-2xl border border-green-500/30 shadow-2xl shadow-green-500/20 p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
              <span className="text-2xl">💾</span>
            </div>
            <h2 className="text-2xl font-bold text-transparent bg-gradient-to-r from-green-300 to-emerald-300 bg-clip-text">
              Save Site
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <input
              type="text"
              placeholder="Site Name"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              className="px-5 py-3 border-2 border-slate-700/50 rounded-xl text-slate-200 bg-slate-800/50 backdrop-blur placeholder:text-slate-500 focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-500/20 transition-all"
            />
            <input
              type="text"
              placeholder="Hostname (e.g., mysite)"
              value={hostname}
              onChange={(e) => setHostname(e.target.value)}
              className="px-5 py-3 border-2 border-slate-700/50 rounded-xl text-slate-200 bg-slate-800/50 backdrop-blur placeholder:text-slate-500 focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-500/20 transition-all"
            />
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => validateHTML(htmlContent)} 
              disabled={isValidating}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl hover:shadow-xl hover:shadow-cyan-500/50 transition-all disabled:opacity-50 font-bold relative overflow-hidden group"
            >
              <span className="relative z-10">{isValidating ? '🔍 Validating...' : '🔍 Validate HTML'}</span>
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </button>
            <button 
              onClick={handleSave} 
              className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:shadow-xl hover:shadow-green-500/50 transition-all font-bold relative overflow-hidden group"
            >
              <span className="relative z-10">💾 Save Site</span>
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-green-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </button>
          </div>
          {(validationErrors.length > 0 || validationWarnings.length > 0) && (
            <p className="mt-4 text-xs text-cyan-400/80 text-center font-medium">
              {validationErrors.length > 0 
                ? '⚠️ Validation found errors. You can still save, but issues should be fixed.'
                : '✓ Validation passed with warnings. Safe to save.'}
            </p>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="backdrop-blur-xl bg-slate-900/60 rounded-2xl border border-purple-500/30 shadow-2xl shadow-purple-500/20 p-6 hover:border-purple-400/50 transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <span className="text-xl">💻</span>
              </div>
              <h2 className="text-xl font-bold text-transparent bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text">
                HTML Code
              </h2>
            </div>
            <textarea
              value={htmlContent}
              onChange={(e) => setHtmlContent(e.target.value)}
              className="w-full h-96 p-4 border-2 border-slate-700/50 rounded-xl font-mono text-sm text-slate-200 bg-slate-800/70 backdrop-blur focus:outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-500/20 transition-all resize-none"
              spellCheck={false}
            />
          </div>
          <div className="backdrop-blur-xl bg-slate-900/60 rounded-2xl border border-cyan-500/30 shadow-2xl shadow-cyan-500/20 p-6 hover:border-cyan-400/50 transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center">
                <span className="text-xl">👁️</span>
              </div>
              <h2 className="text-xl font-bold text-transparent bg-gradient-to-r from-cyan-300 to-blue-300 bg-clip-text">
                Preview
              </h2>
            </div>
            <div className="border-2 border-slate-700/50 rounded-xl bg-white p-2 h-96 overflow-auto">
              <iframe srcDoc={htmlContent} className="w-full h-full border-0 rounded-lg" title="preview" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function EditorPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading editor...</div>}>
      <EditorContent />
    </Suspense>
  )
}
