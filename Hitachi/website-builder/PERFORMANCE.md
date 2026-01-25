# Performance Optimization Guide

## Overview
This platform implements comprehensive performance optimizations for fast I/O operations, efficient content delivery, and optimal user experience.

## Performance Stack

### 1. Caching Layer
- **LRU Cache**: In-memory caching with 500-item limit and 1-hour TTL
- **Redis**: Distributed caching for production environments (with LRU fallback)
- **Configuration**: `src/lib/cache.ts`
- **Usage**:
  ```typescript
  import { getFromCache, setInCache } from '@/lib/cache'
  
  const cachedData = await getFromCache('my-key')
  if (!cachedData) {
    const freshData = await fetchData()
    await setInCache('my-key', freshData, 3600) // 1 hour TTL
  }
  ```

### 2. Compression
- **HTML Minification**: 30-40% size reduction with html-minifier-terser
- **Gzip/Brotli**: Server-side compression with pako
- **Image Compression**: Multi-tier client-side compression (Canvas API)
- **Video Compression**: Resolution scaling with quality optimization
- **Configuration**: `src/lib/compression.ts`

### 3. Image Optimization

#### Client-Side Compression
- **Normal Mode**: 92%→65% quality, 2560px max, 1.5MB target
- **Aggressive Mode**: 75%→40% quality, 1920px max, 1MB target
- **Ultra Mode**: 1280px max for very large images
- **Compression Savings**: Typically 70-90% size reduction

#### Next.js Image Optimization
- **Formats**: AVIF, WebP with automatic fallback
- **Quality**: 90% (high quality)
- **Device Sizes**: Responsive images for all screen sizes
- **Lazy Loading**: Automatic lazy loading with blur-up placeholders
- **Configuration**: `next.config.ts`

### 4. Video Optimization
- **Resolution Scaling**: sqrt(targetSize/currentSize) scaling factor
- **Quality**: 70% compression
- **Max Size**: 100MB final output
- **Auto-Compression**: Automatically compresses videos over 50MB
- **Formats**: MP4, WebM, MOV support

### 5. API Performance
- **Response Caching**: Automatic caching with `withCache` HOF
- **Cache Headers**: ETag, Cache-Control, stale-while-revalidate
- **Automatic Minification**: HTML minified when > 5MB
- **Configuration**: `src/lib/performance.ts`

### 6. Next.js Optimizations
- **SWC Minification**: Fast Rust-based minifier
- **Bundle Analyzer**: Identify large dependencies with `ANALYZE=true npm run build`
- **Compression**: Gzip/Brotli enabled
- **ETags**: Conditional requests for unchanged resources
- **Configuration**: `next.config.ts`

### 7. Middleware
- **Compression Headers**: Accept-Encoding: gzip, br
- **Security Headers**: CSP, X-Frame-Options, X-Content-Type-Options
- **Cache Control**: 
  - Static assets: 1 year cache
  - API routes: no-cache, must-revalidate
- **CORS**: API route CORS headers
- **Configuration**: `src/middleware.ts`

### 8. Performance Monitoring
- **Core Web Vitals**: LCP, FID, CLS, TTFB tracking
- **Long Task Detection**: Warns when tasks > 50ms
- **Resource Timing**: Identifies slow resources (> 1s)
- **Analytics Integration**: Google Analytics event tracking
- **Configuration**: `src/components/PerformanceMonitor.tsx`

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Redis (Optional)
Redis is optional. If not configured, the system automatically falls back to LRU cache.

```bash
# .env.local
REDIS_URL=redis://localhost:6379
# Or for Redis Cloud:
REDIS_URL=redis://username:password@host:port
```

### 3. Start Development Server
```bash
npm run dev
```

### 4. Analyze Bundle Size
```bash
ANALYZE=true npm run build
```

## Performance Best Practices

### Images
1. **Upload**: Use the image uploader in the editor
2. **Compression**: Automatic 3-tier compression
3. **Formats**: Supports JPG, PNG, WebP, AVIF
4. **Max Size**: 10 images, each compressed to < 1.5MB
5. **Display**: Uses Next.js Image component for optimization

### Videos
1. **Upload**: Use the video uploader in the editor
2. **Compression**: Automatic compression if > 50MB
3. **Formats**: MP4, WebM, MOV
4. **Max Size**: 5 videos, each < 100MB after compression
5. **Display**: HTML5 video tags with responsive sizing

### Audio
1. **Upload**: Use the audio uploader in the editor
2. **Formats**: MP3, WAV, OGG
3. **Max Size**: 10MB per file
4. **Display**: Custom audio player with toggle button

### HTML Content
1. **Auto-Minification**: Automatically minifies if > 5MB
2. **Compression**: 30-40% size reduction typical
3. **Caching**: No caching for user-specific edits
4. **Database Limit**: 10MB max after compression

## Performance Metrics

### Target Metrics
- **LCP**: < 2.5s (Largest Contentful Paint)
- **FID**: < 100ms (First Input Delay)
- **CLS**: < 0.1 (Cumulative Layout Shift)
- **TTFB**: < 600ms (Time to First Byte)

### Monitoring
- Open browser console to see performance logs
- Look for `[Performance]` logs
- Check for long task warnings (⚠️)
- Monitor slow resource warnings (⚠️)

### Cache Statistics
```javascript
// In production, check cache stats
import { cacheStats } from '@/lib/cache'
console.log('Cache hit rate:', (cacheStats.hits / cacheStats.total * 100).toFixed(2) + '%')
```

## Production Deployment

### 1. Environment Variables
```bash
# Required
DATABASE_URL=postgresql://...
NEXTAUTH_SECRET=...
ANTHROPIC_API_KEY=...

# Optional (for Redis)
REDIS_URL=redis://...

# Optional (for analytics)
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
```

### 2. Redis Setup
**Option A: AWS ElastiCache**
```bash
# Create ElastiCache Redis cluster
aws elasticache create-cache-cluster \
  --cache-cluster-id myapp-cache \
  --engine redis \
  --cache-node-type cache.t3.micro \
  --num-cache-nodes 1
```

**Option B: Redis Cloud**
- Visit https://redis.com/cloud/
- Create free 30MB instance
- Copy connection string to `REDIS_URL`

**Option C: Self-Hosted**
```bash
docker run -d --name redis -p 6379:6379 redis:7-alpine
```

### 3. Build & Deploy
```bash
# Build for production
npm run build

# Start production server
npm start
```

### 4. Verify Performance
- Run Lighthouse audit
- Check Core Web Vitals
- Monitor cache hit rates
- Analyze bundle sizes

## Troubleshooting

### High Memory Usage
- Reduce LRU cache size in `src/lib/cache.ts` (default: 500 items)
- Enable Redis to offload memory pressure
- Reduce image compression quality settings

### Slow API Responses
- Enable Redis caching
- Check cache hit rates
- Optimize Claude API prompts
- Enable compression middleware

### Large Bundle Sizes
- Run `ANALYZE=true npm run build`
- Review bundle analyzer report
- Add packages to `optimizePackageImports` in `next.config.ts`
- Use dynamic imports for large components

### Image Quality Issues
- Adjust compression settings in `src/app/editor/page.tsx`
- Increase quality percentages (92% → 95%)
- Increase max width settings (2560px → 3840px)
- Use PNG instead of JPEG for graphics/text

## Advanced Configuration

### Custom Cache TTL
```typescript
// src/lib/performance.ts
export const withCache = (handler, config: CacheConfig = {}) => {
  const ttl = config.ttl ?? 3600 // Custom TTL in seconds
  // ...
}
```

### Custom Compression Settings
```typescript
// src/lib/compression.ts
export function minifyHTML(html: string) {
  return minify(html, {
    collapseWhitespace: true,
    removeComments: true,
    minifyCSS: true,
    minifyJS: true,
    removeAttributeQuotes: true,
    // Add custom options here
  })
}
```

### Custom Image Compression
```typescript
// src/app/editor/page.tsx
const compressImage = async (file: File, options = {}) => {
  const maxWidth = options.maxWidth ?? 2560
  const startQuality = options.quality ?? 0.92
  const targetSize = options.targetSize ?? 1.5 * 1024 * 1024
  // ...
}
```

## Performance Checklist

### Development
- [ ] Install all dependencies with `npm install`
- [ ] Configure Redis (optional)
- [ ] Enable PerformanceMonitor in layout
- [ ] Test image compression with large files
- [ ] Test video compression with large files
- [ ] Monitor console for performance warnings

### Pre-Production
- [ ] Run bundle analyzer: `ANALYZE=true npm run build`
- [ ] Optimize large dependencies
- [ ] Test API caching with Redis
- [ ] Run Lighthouse audit
- [ ] Check Core Web Vitals
- [ ] Test compression middleware

### Production
- [ ] Set up Redis in production
- [ ] Configure CDN for static assets
- [ ] Enable analytics tracking
- [ ] Monitor cache hit rates
- [ ] Monitor error rates
- [ ] Set up performance alerts

## Additional Resources

### Libraries Used
- **lru-cache**: In-memory LRU cache (https://github.com/isaacs/node-lru-cache)
- **ioredis**: Redis client (https://github.com/redis/ioredis)
- **compression**: Express/Next.js compression (https://github.com/expressjs/compression)
- **pako**: Fast zlib compression (https://github.com/nodeca/pako)
- **html-minifier-terser**: HTML minification (https://github.com/terser/html-minifier-terser)
- **@next/bundle-analyzer**: Bundle analysis (https://www.npmjs.com/package/@next/bundle-analyzer)

### Documentation
- Next.js Performance: https://nextjs.org/docs/app/building-your-application/optimizing
- Core Web Vitals: https://web.dev/vitals/
- Redis Best Practices: https://redis.io/docs/management/optimization/
- Image Optimization: https://nextjs.org/docs/app/building-your-application/optimizing/images

### Tools
- Lighthouse: https://developers.google.com/web/tools/lighthouse
- WebPageTest: https://www.webpagetest.org/
- Chrome DevTools: https://developer.chrome.com/docs/devtools/
- Next.js Bundle Analyzer: Built-in with `ANALYZE=true npm run build`
