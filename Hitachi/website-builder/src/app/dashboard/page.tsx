'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'

interface Site {
  id: string
  name: string
  hostname: string
  published: boolean
  createdAt: string
  Template: {
    name: string
  }
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [sites, setSites] = useState<Site[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [toggling, setToggling] = useState<string | null>(null)

  const handleTogglePublish = async (siteId: string, siteName: string, currentStatus: boolean) => {
    const action = currentStatus ? 'unpublish' : 'publish'
    if (!confirm(`Are you sure you want to ${action} "${siteName}"?`)) {
      return
    }

    setToggling(siteId)
    try {
      const response = await fetch('/api/sites', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteId,
          published: !currentStatus
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update site')
      }

      const data = await response.json()
      
      // Update the site in the list
      setSites(sites.map(site => 
        site.id === siteId 
          ? { ...site, published: !currentStatus }
          : site
      ))
      
      alert(data.message)
    } catch (error) {
      console.error('Error updating site:', error)
      alert(error instanceof Error ? error.message : 'Failed to update site')
    } finally {
      setToggling(null)
    }
  }

  const handleDeleteSite = async (siteId: string, siteName: string) => {
    if (!confirm(`Are you sure you want to delete "${siteName}"? This action cannot be undone.`)) {
      return
    }

    setDeleting(siteId)
    try {
      const response = await fetch(`/api/sites?id=${siteId}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to delete site')
      }

      // Remove the site from the list
      setSites(sites.filter(site => site.id !== siteId))
      alert('Site deleted successfully')
    } catch (error) {
      console.error('Error deleting site:', error)
      alert(error instanceof Error ? error.message : 'Failed to delete site')
    } finally {
      setDeleting(null)
    }
  }

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
      return
    }

    if (status === 'authenticated') {
      fetch('/api/sites')
        .then(async res => {
          if (!res.ok) {
            const errorData = await res.json().catch(() => ({ error: 'Unknown error' }))
            
            // If user not found, automatically sign out and redirect
            if (res.status === 404 && errorData.error === 'User not found') {
              setLoading(false)
              setTimeout(() => {
                alert('Your user account no longer exists in the database. Please register a new account.')
                signOut({ callbackUrl: '/auth/register' })
              }, 100)
              return null
            }
            
            // For other errors, set error state
            setError(errorData.error || `Failed to fetch sites (${res.status})`)
            setLoading(false)
            return null
          }
          return res.json()
        })
        .then(data => {
          if (!data) return // Already handled error or user not found
          
          if (Array.isArray(data)) {
            setSites(data)
          } else {
            console.error('Sites data is not an array:', data)
            setSites([])
          }
          setLoading(false)
        })
        .catch(error => {
          console.error('Error loading sites:', error)
          // Don't set error if we're already handling it
          if (!error.message?.includes('aborted')) {
            setError(error.message)
          }
          setSites([])
          setLoading(false)
        })
    }
  }, [status, router])

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900 flex items-center justify-center">
        <div className="text-2xl text-cyan-300 font-bold animate-pulse">Loading...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900 relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute w-96 h-96 bg-red-500/20 rounded-full blur-3xl -top-48 -left-48 animate-pulse"></div>
          <div className="absolute w-96 h-96 bg-orange-500/20 rounded-full blur-3xl top-1/2 -right-48 animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>

        <div className="container mx-auto px-4 py-8 relative z-10">
          <div className="max-w-2xl mx-auto">
            <div className="backdrop-blur-xl bg-slate-900/60 border border-red-500/30 rounded-2xl p-8 shadow-2xl shadow-red-500/20">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
                  <span className="text-2xl">⚠️</span>
                </div>
                <h2 className="text-2xl font-bold text-transparent bg-gradient-to-r from-red-300 to-orange-300 bg-clip-text">
                  Error Loading Dashboard
                </h2>
              </div>
              <p className="text-red-300 mb-6 text-lg">{error}</p>
              {error.includes('User not found') && (
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-6 mb-6 backdrop-blur">
                  <p className="text-yellow-300 mb-3 font-medium">
                    <strong>Note:</strong> Your account session exists but the user record is missing from the database.
                  </p>
                  <p className="text-yellow-400/80 text-sm">
                    This can happen after a database migration. Please sign out and create a new account.
                  </p>
                </div>
              )}
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setError(null)
                    setLoading(true)
                    window.location.reload()
                  }}
                  className="px-6 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl hover:shadow-xl hover:shadow-cyan-500/50 transition-all font-bold"
                >
                  Retry
                </button>
                <button
                  onClick={() => signOut({ callbackUrl: '/auth/register' })}
                  className="px-6 py-3 bg-gradient-to-r from-red-600 to-orange-600 text-white rounded-xl hover:shadow-xl hover:shadow-red-500/50 transition-all font-bold"
                >
                  Sign Out & Register
                </button>
                <button
                  onClick={() => router.push('/auth/signin')}
                  className="px-6 py-3 bg-gradient-to-r from-slate-600 to-slate-700 text-white rounded-xl hover:shadow-xl hover:shadow-slate-500/50 transition-all font-bold"
                >
                  Back to Sign In
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute w-96 h-96 bg-purple-500/20 rounded-full blur-3xl -top-48 -left-48 animate-pulse"></div>
        <div className="absolute w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl top-1/2 -right-48 animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute w-96 h-96 bg-pink-500/20 rounded-full blur-3xl -bottom-48 left-1/3 animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Futuristic Navigation Bar */}
      <nav className="relative backdrop-blur-xl bg-slate-900/60 border-b border-cyan-500/30 shadow-lg shadow-cyan-500/10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <Link href="/" className="text-2xl font-black bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent hover:scale-105 transition-transform">
              ⚡ FUTURE BUILDER
            </Link>
            <div className="flex gap-6 items-center">
              <Link href="/templates" className="text-cyan-300 hover:text-cyan-100 transition-colors font-medium">
                Templates
              </Link>
              <Link href="/domains" className="text-cyan-300 hover:text-cyan-100 transition-colors font-medium">
                Domains
              </Link>
              <Link href="/pricing" className="text-cyan-300 hover:text-cyan-100 transition-colors font-medium">
                Pricing
              </Link>
              <Link href="/dashboard" className="px-4 py-2 bg-cyan-500/20 border border-cyan-500/50 text-cyan-300 rounded-lg font-bold">
                Dashboard
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="px-4 py-2 bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-lg hover:shadow-lg hover:shadow-red-500/50 transition-all font-medium"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-6 py-12 relative z-10">
        <div className="flex justify-between items-center mb-10">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-1 h-16 bg-gradient-to-b from-cyan-400 to-purple-600 rounded-full"></div>
              <h1 className="text-5xl font-black bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">
                My Sites
              </h1>
            </div>
            <p className="text-cyan-400/80 text-lg ml-6">
              Welcome, {session?.user?.name || session?.user?.email}
            </p>
          </div>
          <Link
            href="/templates"
            className="px-8 py-4 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 text-white rounded-xl hover:shadow-2xl hover:shadow-purple-500/50 transition-all font-bold text-lg relative overflow-hidden group"
          >
            <span className="relative z-10 flex items-center gap-2">
              <span>+</span>
              <span>Create New Site</span>
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </Link>
        </div>

        {sites.length === 0 ? (
          <div className="text-center py-20 backdrop-blur-xl bg-slate-900/60 rounded-2xl border border-cyan-500/30 shadow-2xl shadow-cyan-500/20">
            <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-cyan-500 to-purple-500 flex items-center justify-center">
              <span className="text-5xl">🚀</span>
            </div>
            <p className="text-2xl text-cyan-300 mb-4 font-bold">No sites yet</p>
            <p className="text-cyan-400/60 mb-8 text-lg">Get started by creating your first site</p>
            <Link
              href="/templates"
              className="inline-block px-8 py-4 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 text-white rounded-xl hover:shadow-2xl hover:shadow-purple-500/50 transition-all font-bold text-lg relative overflow-hidden group"
            >
              <span className="relative z-10">Browse Templates</span>
              <div className="absolute inset-0 bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {sites.map(site => (
              <div
                key={site.id}
                className="backdrop-blur-xl bg-slate-900/60 rounded-2xl border border-purple-500/30 shadow-2xl shadow-purple-500/20 p-6 hover:border-purple-400/50 hover:scale-105 transition-all"
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-bold text-xl text-transparent bg-gradient-to-r from-cyan-300 to-purple-300 bg-clip-text">{site.name}</h3>
                  <span
                    className={`px-3 py-1 text-xs rounded-lg font-bold backdrop-blur ${
                      site.published
                        ? 'bg-green-500/20 border border-green-500/50 text-green-300'
                        : 'bg-slate-500/20 border border-slate-500/50 text-slate-300'
                    }`}
                  >
                    {site.published ? '✓ Published' : '○ Draft'}
                  </span>
                </div>
                <div className="space-y-2 mb-6">
                  <p className="text-sm text-cyan-300/80">
                    <strong className="text-cyan-300">Hostname:</strong> {site.hostname}
                  </p>
                  <p className="text-sm text-purple-300/80">
                    <strong className="text-purple-300">Template:</strong> {site.Template.name}
                  </p>
                </div>
                <div className="flex gap-2 mb-3">
                  <Link
                    href={`/editor?siteId=${site.id}`}
                    className="flex-1 text-center px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg hover:shadow-lg hover:shadow-cyan-500/50 transition-all font-medium"
                  >
                    Edit
                  </Link>
                  <a
                    href={`/sites/${site.hostname}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 text-center px-4 py-2 bg-slate-700/50 border border-slate-600 text-slate-200 rounded-lg hover:bg-slate-700 transition-all font-medium backdrop-blur"
                  >
                    View
                  </a>
                  <Link
                    href={`/dashboard/sites/${site.id}/settings`}
                    className="px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:shadow-lg hover:shadow-green-500/50 transition-all"
                    title="Site Settings"
                  >
                    ⚙️
                  </Link>
                </div>
                <button
                  onClick={() => handleTogglePublish(site.id, site.name, site.published)}
                  disabled={toggling === site.id}
                  className={`w-full px-4 py-2 rounded-lg transition-all font-medium mb-2 ${
                    site.published
                      ? 'bg-gradient-to-r from-orange-600 to-yellow-600 hover:shadow-lg hover:shadow-orange-500/50 text-white'
                      : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:shadow-lg hover:shadow-green-500/50 text-white'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {toggling === site.id 
                    ? '⏳ Updating...' 
                    : site.published 
                      ? '📴 Unpublish Site' 
                      : '📡 Publish Site'}
                </button>
                <button
                  onClick={() => handleDeleteSite(site.id, site.name)}
                  disabled={deleting === site.id}
                  className="w-full px-4 py-2 bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-lg hover:shadow-lg hover:shadow-red-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  {deleting === site.id ? '🗑️ Deleting...' : '🗑️ Delete Site'}
                </button>
                <p className="text-xs text-cyan-400/60 mt-4 text-center">
                  Created {new Date(site.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
