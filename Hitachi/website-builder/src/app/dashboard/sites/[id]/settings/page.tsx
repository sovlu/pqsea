'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'

interface Site {
  id: string
  name: string
  hostname: string
  customDomain: string | null
  published: boolean
}

export default function SiteSettingsPage() {
  const params = useParams()
  const router = useRouter()
  const { data: session, status } = useSession()
  const [site, setSite] = useState<Site | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [customDomain, setCustomDomain] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
      return
    }

    if (status === 'authenticated' && params.id) {
      fetch(`/api/sites/${params.id}`)
        .then(res => res.json())
        .then(data => {
          setSite(data)
          setCustomDomain(data.customDomain || '')
          setLoading(false)
        })
        .catch(error => {
          console.error('Error loading site:', error)
          setLoading(false)
        })
    }
  }, [status, params.id, router])

  const handleSaveCustomDomain = async () => {
    if (!site) return

    setSaving(true)
    try {
      const response = await fetch('/api/sites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteId: site.id,
          name: site.name,
          hostname: site.hostname,
          htmlContent: '', // Not updating content
          templateId: '', // Not updating template
          customDomain: customDomain || null
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update domain')
      }

      alert('Custom domain updated successfully!')
      setSite({ ...site, customDomain: customDomain || null })
    } catch (error) {
      console.error('Error updating domain:', error)
      alert(error instanceof Error ? error.message : 'Failed to update domain')
    } finally {
      setSaving(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    )
  }

  if (!site) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-red-600">Site not found</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Bar */}
      <nav className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-blue-600 hover:text-blue-700">
            Website Builder
          </Link>
          <div className="flex gap-4 items-center">
            <Link href="/dashboard" className="text-gray-700 hover:text-gray-900">
              Dashboard
            </Link>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-6">
          <Link href="/dashboard" className="text-blue-600 hover:text-blue-700">
            ← Back to Dashboard
          </Link>
        </div>

        <h1 className="text-4xl font-bold text-gray-900 mb-2">{site.name}</h1>
        <p className="text-gray-600 mb-8">Site Settings</p>

        {/* Default URL */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Default URL</h2>
          <div className="bg-gray-50 rounded p-4">
            <p className="text-sm text-gray-600 mb-2">Your site is accessible at:</p>
            <a
              href={`/sites/${site.hostname}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-700 font-mono"
            >
              {typeof window !== 'undefined' && window.location.origin}/sites/{site.hostname}
            </a>
          </div>
        </div>

        {/* Custom Domain */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Custom Domain</h2>
          <p className="text-gray-600 mb-4">
            Connect your own domain name to this site (e.g., www.yourdomain.com)
          </p>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Custom Domain
            </label>
            <input
              type="text"
              placeholder="www.example.com"
              value={customDomain}
              onChange={(e) => setCustomDomain(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg text-gray-900 bg-white placeholder:text-gray-400"
            />
            <p className="text-xs text-gray-500 mt-1">
              Enter your domain without http:// or https://
            </p>
          </div>

          <button
            onClick={handleSaveCustomDomain}
            disabled={saving}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400"
          >
            {saving ? 'Saving...' : 'Save Custom Domain'}
          </button>

          {site.customDomain && (
            <div className="mt-4 p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-green-800">
                ✓ Custom domain configured: <strong>{site.customDomain}</strong>
              </p>
            </div>
          )}
        </div>

        {/* DNS Configuration Instructions */}
        <div className="bg-blue-50 rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">DNS Configuration</h2>
          <p className="text-gray-700 mb-4">
            To connect your custom domain, add the following DNS records at your domain registrar:
          </p>

          <div className="bg-white rounded p-4 mb-4 font-mono text-sm">
            <div className="mb-3">
              <p className="text-gray-600 mb-1">Type: <span className="text-gray-900 font-semibold">A</span></p>
              <p className="text-gray-600 mb-1">Name: <span className="text-gray-900 font-semibold">@</span></p>
              <p className="text-gray-600">Value: <span className="text-gray-900 font-semibold">YOUR_SERVER_IP</span></p>
            </div>
            <div className="pt-3 border-t">
              <p className="text-gray-600 mb-1">Type: <span className="text-gray-900 font-semibold">A</span></p>
              <p className="text-gray-600 mb-1">Name: <span className="text-gray-900 font-semibold">www</span></p>
              <p className="text-gray-600">Value: <span className="text-gray-900 font-semibold">YOUR_SERVER_IP</span></p>
            </div>
          </div>

          <div className="space-y-3 text-sm text-gray-700 mb-4">
            <p>
              <strong>Step 1:</strong> Log in to your domain registrar (GoDaddy, Namecheap, Cloudflare, etc.)
            </p>
            <p>
              <strong>Step 2:</strong> Find the DNS settings or DNS management page
            </p>
            <p>
              <strong>Step 3:</strong> Add two A records pointing to your server's IP address
            </p>
            <p>
              <strong>Step 4:</strong> Wait 15-30 minutes for DNS propagation
            </p>
            <p className="text-gray-600 italic">
              Note: DNS changes can take up to 48 hours to fully propagate worldwide
            </p>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded p-4">
            <p className="text-sm font-semibold text-yellow-900 mb-2">
              📌 Multiple Domains on Same IP
            </p>
            <p className="text-sm text-yellow-800 mb-2">
              Our platform automatically routes different domains to their respective sites using virtual hosting.
              All your custom domains can point to the same server IP address.
            </p>
            <ul className="text-sm text-yellow-800 list-disc list-inside space-y-1">
              <li>Multiple sites can use different custom domains</li>
              <li>All domains point to the same IP address</li>
              <li>Platform automatically detects and routes each domain</li>
              <li>No additional server configuration needed</li>
            </ul>
          </div>
        </div>

        {/* How It Works */}
        <div className="bg-gray-50 rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">How It Works</h2>
          <div className="space-y-3 text-sm text-gray-700">
            <div className="flex gap-3">
              <span className="text-2xl">🌐</span>
              <div>
                <p className="font-semibold">Virtual Host Routing</p>
                <p>Our platform uses middleware to detect which domain is being accessed and automatically serves the correct site content.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <span className="text-2xl">🔄</span>
              <div>
                <p className="font-semibold">Same IP, Multiple Sites</p>
                <p>All your custom domains (example1.com, example2.com, etc.) can point to the same server IP address.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <span className="text-2xl">⚡</span>
              <div>
                <p className="font-semibold">Automatic Detection</p>
                <p>When a visitor accesses your custom domain, our system instantly identifies which site to display.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <span className="text-2xl">🔒</span>
              <div>
                <p className="font-semibold">SSL/HTTPS Support</p>
                <p>Each custom domain can have its own SSL certificate for secure HTTPS connections (requires SSL configuration).</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 flex gap-4">
          <Link
            href={`/editor?siteId=${site.id}`}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Edit Site
          </Link>
          <a
            href={`/sites/${site.hostname}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
          >
            View Site
          </a>
        </div>
      </div>
    </div>
  )
}
