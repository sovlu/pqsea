'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'

interface Template {
  id: string
  name: string
  description: string
  thumbnail: string | null
  category: string | null
}

export default function Home() {
  const { data: session, status } = useSession()
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/templates')
      .then(res => res.json())
      .then(data => {
        setTemplates(data.slice(0, 6)) // Show only first 6 templates
        setLoading(false)
      })
      .catch(error => {
        console.error('Error loading templates:', error)
        setLoading(false)
      })
  }, [])
  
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
              {session ? (
                <Link href="/dashboard" className="px-6 py-2 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg hover:shadow-purple-500/50 transition-all font-bold">
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link href="/auth/signin" className="text-cyan-300 hover:text-cyan-100 transition-colors font-medium">
                    Sign In
                  </Link>
                  <Link href="/auth/register" className="px-6 py-2 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg hover:shadow-purple-500/50 transition-all font-bold">
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-6 py-20 relative z-10">
        {/* Hero Section */}
        <div className="text-center mb-24">
          <div className="inline-block mb-6 px-6 py-2 bg-cyan-500/10 border border-cyan-500/30 rounded-full backdrop-blur">
            <span className="text-cyan-300 font-bold text-sm uppercase tracking-wider">Next Generation Website Builder</span>
          </div>
          <h1 className="text-7xl font-black mb-6 bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300 bg-clip-text text-transparent leading-tight">
            Website Builder<br />Platform
          </h1>
          <p className="text-2xl text-cyan-400/80 mb-12 max-w-3xl mx-auto leading-relaxed">
            Create, customize, and deploy your website with AI-powered editing
          </p>
          {status === 'loading' ? (
            <div className="text-cyan-300 text-lg animate-pulse">Loading...</div>
          ) : session ? (
            <div className="flex gap-6 justify-center">
              <Link
                href="/templates"
                className="px-8 py-4 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 text-white rounded-xl hover:shadow-2xl hover:shadow-purple-500/50 transition-all font-bold text-lg relative overflow-hidden group"
              >
                <span className="relative z-10">Browse Templates</span>
                <div className="absolute inset-0 bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </Link>
              <Link
                href="/dashboard"
                className="px-8 py-4 bg-slate-800/50 backdrop-blur border-2 border-cyan-500/50 text-cyan-300 rounded-xl hover:bg-slate-800/70 hover:shadow-xl hover:shadow-cyan-500/30 transition-all font-bold text-lg"
              >
                My Sites
              </Link>
            </div>
          ) : (
            <div className="flex gap-6 justify-center">
              <Link
                href="/auth/signin"
                className="px-8 py-4 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 text-white rounded-xl hover:shadow-2xl hover:shadow-purple-500/50 transition-all font-bold text-lg relative overflow-hidden group"
              >
                <span className="relative z-10">Sign In</span>
                <div className="absolute inset-0 bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </Link>
              <Link
                href="/auth/register"
                className="px-8 py-4 bg-slate-800/50 backdrop-blur border-2 border-cyan-500/50 text-cyan-300 rounded-xl hover:bg-slate-800/70 hover:shadow-xl hover:shadow-cyan-500/30 transition-all font-bold text-lg"
              >
                Create Account
              </Link>
            </div>
          )}
        </div>

        {/* Features Section */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-24">
          <div className="backdrop-blur-xl bg-slate-900/60 rounded-2xl border border-cyan-500/30 shadow-2xl shadow-cyan-500/20 p-8 hover:border-cyan-400/50 hover:scale-105 transition-all">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center mb-6">
              <span className="text-4xl">🎨</span>
            </div>
            <h3 className="text-2xl font-bold mb-4 text-transparent bg-gradient-to-r from-cyan-300 to-blue-300 bg-clip-text">Choose Templates</h3>
            <p className="text-cyan-400/80 leading-relaxed">
              Select from pre-built HTML templates sourced from our content library
            </p>
          </div>
          <div className="backdrop-blur-xl bg-slate-900/60 rounded-2xl border border-purple-500/30 shadow-2xl shadow-purple-500/20 p-8 hover:border-purple-400/50 hover:scale-105 transition-all">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-6">
              <span className="text-4xl">🤖</span>
            </div>
            <h3 className="text-2xl font-bold mb-4 text-transparent bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text">AI-Powered Editing</h3>
            <p className="text-purple-400/80 leading-relaxed">
              Use Claude AI to modify content with natural language instructions
            </p>
          </div>
          <div className="backdrop-blur-xl bg-slate-900/60 rounded-2xl border border-pink-500/30 shadow-2xl shadow-pink-500/20 p-8 hover:border-pink-400/50 hover:scale-105 transition-all">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-pink-500 to-orange-500 flex items-center justify-center mb-6">
              <span className="text-4xl">🌐</span>
            </div>
            <h3 className="text-2xl font-bold mb-4 text-transparent bg-gradient-to-r from-pink-300 to-orange-300 bg-clip-text">Deploy Anywhere</h3>
            <p className="text-pink-400/80 leading-relaxed">
              Publish your site to a custom hostname instantly
            </p>
          </div>
        </div>

        {/* Templates Preview Section */}
        <div className="mt-20">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-4 mb-6">
              <div className="w-1 h-12 bg-gradient-to-b from-cyan-400 to-purple-600 rounded-full"></div>
              <h2 className="text-5xl font-black bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">
                Featured Templates
              </h2>
              <div className="w-1 h-12 bg-gradient-to-b from-purple-400 to-pink-600 rounded-full"></div>
            </div>
            <p className="text-xl text-cyan-400/80">
              Choose from our collection of professionally designed templates
            </p>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="text-cyan-300 text-lg animate-pulse">Loading templates...</div>
            </div>
          ) : templates.length > 0 ? (
            <>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
                {templates.map(template => (
                  <div
                    key={template.id}
                    className="backdrop-blur-xl bg-slate-900/60 rounded-2xl border border-purple-500/30 shadow-2xl shadow-purple-500/20 overflow-hidden hover:border-purple-400/50 hover:scale-105 transition-all group"
                  >
                    <div className="h-56 bg-gradient-to-br from-cyan-500/20 via-purple-500/20 to-pink-500/20 flex items-center justify-center relative overflow-hidden">
                      {template.thumbnail ? (
                        <img
                          src={template.thumbnail}
                          alt={template.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="text-6xl opacity-50">📄</div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-60"></div>
                    </div>
                    <div className="p-6">
                      <h3 className="font-bold text-xl mb-3 text-transparent bg-gradient-to-r from-cyan-300 to-purple-300 bg-clip-text">{template.name}</h3>
                      <p className="text-cyan-400/70 text-sm mb-4 line-clamp-2">
                        {template.description || 'No description'}
                      </p>
                      {template.category && (
                        <span className="inline-block px-3 py-1 bg-purple-500/20 border border-purple-500/50 text-purple-300 text-xs rounded-lg font-medium backdrop-blur">
                          {template.category}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="text-center mt-12">
                <Link
                  href="/templates"
                  className="inline-block px-10 py-4 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 text-white rounded-xl hover:shadow-2xl hover:shadow-purple-500/50 transition-all font-bold text-lg relative overflow-hidden group"
                >
                  <span className="relative z-10 flex items-center gap-2">
                    <span>View All Templates</span>
                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </Link>
              </div>
            </>
          ) : (
            <div className="text-center py-12 backdrop-blur-xl bg-slate-900/60 rounded-2xl border border-cyan-500/30">
              <p className="text-cyan-400/70 text-lg">No templates available yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
