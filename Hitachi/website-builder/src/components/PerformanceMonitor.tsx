'use client'

import { useEffect } from 'react'

export function PerformanceMonitor() {
  useEffect(() => {
    if (typeof window === 'undefined') return
    
    // Monitor Core Web Vitals
    const reportWebVitals = (metric: any) => {
      console.log(`[Performance] ${metric.name}:`, metric.value)
      
      // Send to analytics if needed
      if (window.gtag) {
        window.gtag('event', metric.name, {
          value: Math.round(metric.value),
          metric_id: metric.id,
          metric_value: metric.value,
          metric_delta: metric.delta,
        })
      }
    }
    
    // Largest Contentful Paint (LCP)
    const lcpObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries()
      const lastEntry = entries[entries.length - 1]
      reportWebVitals({
        name: 'LCP',
        value: lastEntry.startTime,
        id: 'v3',
        delta: lastEntry.startTime,
      })
    })
    
    try {
      lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true })
    } catch (e) {
      console.warn('LCP observer not supported')
    }
    
    // First Input Delay (FID)
    const fidObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries()
      entries.forEach((entry: any) => {
        reportWebVitals({
          name: 'FID',
          value: entry.processingStart - entry.startTime,
          id: 'v3',
          delta: entry.processingStart - entry.startTime,
        })
      })
    })
    
    try {
      fidObserver.observe({ type: 'first-input', buffered: true })
    } catch (e) {
      console.warn('FID observer not supported')
    }
    
    // Cumulative Layout Shift (CLS)
    let clsValue = 0
    const clsObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as any[]) {
        if (!entry.hadRecentInput) {
          clsValue += entry.value
        }
      }
      
      reportWebVitals({
        name: 'CLS',
        value: clsValue,
        id: 'v3',
        delta: clsValue,
      })
    })
    
    try {
      clsObserver.observe({ type: 'layout-shift', buffered: true })
    } catch (e) {
      console.warn('CLS observer not supported')
    }
    
    // Time to First Byte (TTFB)
    const navigationEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
    if (navigationEntry) {
      const ttfb = navigationEntry.responseStart - navigationEntry.requestStart
      reportWebVitals({
        name: 'TTFB',
        value: ttfb,
        id: 'v3',
        delta: ttfb,
      })
    }
    
    // Long Tasks
    const longTaskObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.duration > 50) {
          console.warn(`⚠️ Long task detected: ${entry.duration.toFixed(2)}ms`)
        }
      }
    })
    
    try {
      longTaskObserver.observe({ type: 'longtask', buffered: true })
    } catch (e) {
      console.warn('Long task observer not supported')
    }
    
    // Resource timing
    const resourceObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as PerformanceResourceTiming[]) {
        if (entry.duration > 1000) {
          console.warn(`⚠️ Slow resource: ${entry.name} (${entry.duration.toFixed(2)}ms)`)
        }
      }
    })
    
    try {
      resourceObserver.observe({ type: 'resource', buffered: true })
    } catch (e) {
      console.warn('Resource observer not supported')
    }
    
    return () => {
      lcpObserver.disconnect()
      fidObserver.disconnect()
      clsObserver.disconnect()
      longTaskObserver.disconnect()
      resourceObserver.disconnect()
    }
  }, [])
  
  return null
}

declare global {
  interface Window {
    gtag?: (...args: any[]) => void
  }
}
