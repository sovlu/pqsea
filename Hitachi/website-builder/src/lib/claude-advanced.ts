import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || ''
})

interface AdvancedEditRequest {
  content: string
  prompt: string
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
  dataSource?: {
    name: string
    type: string
    data: any[]
  }
  features?: {
    multiPage?: boolean
    charts?: boolean
    dataVisualization?: boolean
    externalAPI?: boolean
  }
}

export async function generateAdvancedContent(request: AdvancedEditRequest): Promise<string> {
  const { content, prompt, imageUrl, images, audio, videos, textToSpeech, dataSource, features } = request

  let systemPrompt = `You are an expert web developer who creates complete, production-ready web applications.

You can:
1. Generate multi-page websites with navigation
2. Create interactive charts and data visualizations using Chart.js, D3.js, ApexCharts, or Plotly
3. Import and visualize data from Excel files, APIs, and databases
4. Build responsive, modern UIs with Tailwind CSS
5. Add interactivity with vanilla JavaScript

IMPORTANT RULES:
- Always include ALL necessary libraries via CDN (Chart.js, Plotly, etc.)
- Make visualizations responsive and interactive
- Add proper error handling for data loading
- Use modern ES6+ JavaScript
- Include navigation between pages if multi-page
- Add data refresh/reload functionality
- Make charts accessible with proper labels and legends
- Return ONLY the complete HTML code, no explanations`

  let userPrompt = prompt

  // Add data source context
  if (dataSource) {
    userPrompt += `\n\nDATA SOURCE AVAILABLE:
Name: ${dataSource.name}
Type: ${dataSource.type}
Sample data (first 5 rows):
${JSON.stringify(dataSource.data.slice(0, 5), null, 2)}

Full data structure:
Columns: ${Object.keys(dataSource.data[0] || {}).join(', ')}
Total rows: ${dataSource.data.length}

The complete data is available in the variable 'chartData'.`
  }

  // Add image context
  if (images && images.length > 0) {
    userPrompt += `\n\nIMAGES AVAILABLE (${images.length} compressed images):\n`
    images.forEach((img, idx) => {
      userPrompt += `\nImage ${idx + 1}: "${img.name}"\n`
      userPrompt += `  - Inline data URL ready to use: <img src="${img.url}" alt="${img.name.replace(/\.[^.]+$/, '')}" />\n`
      userPrompt += `  - Optimized size: ${(img.size / 1024).toFixed(0)} KB (${(((img.originalSize - img.size) / img.originalSize) * 100).toFixed(0)}% smaller)\n`
    })
    userPrompt += `\nThese are inline data URLs - no external hosting needed!`
  } else if (imageUrl) {
    userPrompt += `\n\nIMAGE AVAILABLE: ${imageUrl}
You can use this image in the design with: <img src="${imageUrl}" alt="User provided image">`
  }

  // Add background music context
  if (audio) {
    userPrompt += `\n\nBACKGROUND MUSIC AVAILABLE:\n`
    userPrompt += `File: "${audio.name}" (${(audio.size / 1024 / 1024).toFixed(2)} MB)\n\n`
    userPrompt += `IMPORTANT: Add this audio with auto-play and loop, plus a mute button:\n`
    userPrompt += `<audio id="bgMusic" autoplay loop><source src="${audio.url}"></audio>\n`
    userPrompt += `<button onclick="toggleMusic()" style="position:fixed;bottom:20px;right:20px;z-index:1000;padding:10px 20px;background:#8b5cf6;color:white;border:none;border-radius:8px;cursor:pointer;font-size:16px;">🔊</button>\n`
    userPrompt += `<script>function toggleMusic(){const a=document.getElementById('bgMusic');a.muted=!a.muted;event.target.textContent=a.muted?'🔇':'🔊';}</script>`
  }

  // Add videos context
  if (videos && videos.length > 0) {
    userPrompt += `\n\nVIDEOS AVAILABLE (${videos.length} video(s)):\n\n`
    videos.forEach((video, idx) => {
      userPrompt += `Video ${idx + 1}: "${video.name}" (${(video.size / 1024 / 1024).toFixed(2)} MB)\n`
      userPrompt += `Use: <video controls style="max-width:100%;height:auto;border-radius:8px;"><source src="${video.url}" type="video/mp4"></video>\n\n`
    })
    userPrompt += `IMPORTANT: Make videos responsive, add modern styling, ensure controls are visible.`
  }

  // Add text-to-speech context
  if (textToSpeech) {
    userPrompt += `\n\nTEXT-TO-SPEECH WELCOME MESSAGE:\n`
    userPrompt += `Text: "${textToSpeech.text}"\n`
    userPrompt += `Voice: ${textToSpeech.voice} (pitch: ${textToSpeech.voice === 'female' ? '1.2' : '0.8'})\n`
    userPrompt += `Auto-play on load: ${textToSpeech.autoPlay}\n\n`
    userPrompt += `IMPORTANT: Add this script to speak the welcome message:\n`
    if (textToSpeech.autoPlay) {
      userPrompt += `<script>window.addEventListener('load',()=>{setTimeout(()=>{const u=new SpeechSynthesisUtterance("${textToSpeech.text.replace(/"/g, '\\"')}");u.rate=0.9;u.pitch=${textToSpeech.voice === 'female' ? '1.2' : '0.8'};speechSynthesis.speak(u);},1000);});</script>`
    } else {
      userPrompt += `<button onclick="playWelcome()">🔊 Welcome</button>\n`
      userPrompt += `<script>function playWelcome(){const u=new SpeechSynthesisUtterance("${textToSpeech.text.replace(/"/g, '\\"')}");u.rate=0.9;u.pitch=${textToSpeech.voice === 'female' ? '1.2' : '0.8'};speechSynthesis.speak(u);}</script>`
    }
  }

  // Add feature-specific instructions
  if (features?.multiPage) {
    userPrompt += `\n\nMULTI-PAGE REQUIREMENT:
- Create multiple pages with navigation menu
- Use anchor links or JavaScript to switch between sections
- Add a persistent navigation bar
- Each page should have unique content`
  }

  if (features?.charts || features?.dataVisualization) {
    userPrompt += `\n\nCHART REQUIREMENTS:
- Use Chart.js or Plotly for interactive visualizations
- Include CDN: <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
- OR: <script src="https://cdn.plot.ly/plotly-latest.min.js"></script>
- Make charts responsive with proper sizing
- Add tooltips and legends
- Use appropriate chart types for the data`
  }

  if (features?.externalAPI) {
    userPrompt += `\n\nAPI INTEGRATION:
- Use fetch() to load external data
- Add loading states and error handling
- Implement data caching if appropriate
- Show loading spinners during API calls`
  }

  userPrompt += `\n\nCurrent HTML content to modify:\n${content}`

  const message = await client.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 16000,
    system: systemPrompt,
    messages: [
      {
        role: 'user',
        content: userPrompt
      }
    ]
  })

  const responseContent = message.content[0]
  if (responseContent.type === 'text') {
    let html = responseContent.text

    // Inject data into HTML if data source provided
    if (dataSource) {
      const dataScript = `
<script>
// Data from ${dataSource.name}
const chartData = ${JSON.stringify(dataSource.data)};
console.log('Loaded ${dataSource.data.length} rows of data');
</script>`
      
      // Insert before closing body tag
      html = html.replace('</body>', `${dataScript}\n</body>`)
    }

    return html
  }

  throw new Error('Unexpected response format from Claude')
}

// Generate navigation HTML for multi-page sites
export function generateNavigation(pages: Array<{ name: string; slug: string }>): string {
  return `
<nav class="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg">
  <div class="container mx-auto px-4 py-3">
    <div class="flex items-center justify-between">
      <div class="text-xl font-bold">My Site</div>
      <ul class="flex space-x-6">
        ${pages.map(page => `
        <li>
          <a href="/${page.slug}" class="hover:text-blue-200 transition">
            ${page.name}
          </a>
        </li>
        `).join('')}
      </ul>
    </div>
  </div>
</nav>`
}

// Generate chart template
export function generateChartTemplate(chartType: 'bar' | 'line' | 'pie' | 'scatter'): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Data Visualization</title>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-50">
  <div class="container mx-auto p-8">
    <h1 class="text-3xl font-bold mb-6">Data Dashboard</h1>
    
    <div class="bg-white rounded-lg shadow-lg p-6">
      <canvas id="myChart"></canvas>
    </div>
  </div>

  <script>
    const ctx = document.getElementById('myChart').getContext('2d');
    const myChart = new Chart(ctx, {
      type: '${chartType}',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
          label: 'Sales Data',
          data: [12, 19, 3, 5, 2, 3],
          backgroundColor: 'rgba(59, 130, 246, 0.5)',
          borderColor: 'rgba(59, 130, 246, 1)',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            display: true,
            position: 'top'
          },
          title: {
            display: true,
            text: 'Monthly Sales Report'
          }
        }
      }
    });
  </script>
</body>
</html>`
}
