'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'

interface Template {
  id: string
  name: string
  description: string
  thumbnail: string | null
  category: string | null
}

export default function TemplatesPage() {
  const { data: session } = useSession()
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/templates')
      .then(res => res.json())
      .then(data => {
        setTemplates(data)
        setLoading(false)
      })
      .catch(error => {
        console.error('Error loading templates:', error)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading templates...</div>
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
            <Link href="/templates" className="text-gray-700 hover:text-gray-900 font-semibold">
              Templates
            </Link>
            <Link href="/pricing" className="text-gray-700 hover:text-gray-900">
              Pricing
            </Link>
            {session ? (
              <>
                <Link href="/dashboard" className="text-gray-700 hover:text-gray-900">
                  Dashboard
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link href="/auth/signin" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition">
                Sign In
              </Link>
            )}
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Template Gallery</h1>
          <Link href="/" className="text-blue-600 hover:underline">
            ← Back to Home
          </Link>
        </div>

        {templates.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-xl text-gray-600 mb-4">No templates available yet</p>
            <p className="text-gray-500">Templates will be loaded from /lesson/content</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
            {templates.map((template, index) => {
              // Generate a unique gradient for each template using index
              const gradients = [
                'from-blue-400 to-purple-500',
                'from-green-400 to-cyan-500',
                'from-pink-400 to-rose-500',
                'from-yellow-400 to-orange-500',
                'from-indigo-400 to-blue-500',
                'from-red-400 to-pink-500',
                'from-teal-400 to-green-500',
                'from-purple-400 to-indigo-500'
              ]
              const gradient = gradients[index % gradients.length]
              
              return (
              <div
                key={template.id}
                className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition"
              >
                <div className={`h-48 bg-gradient-to-br ${gradient} flex items-center justify-center relative`}>
                  {template.thumbnail ? (
                    <img
                      src={template.thumbnail}
                      alt={template.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center text-white">
                      <div className="text-5xl mb-2">📄</div>
                      <div className="text-xs font-medium opacity-90">{template.category || 'Template'}</div>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-lg mb-2 text-gray-900">{template.name}</h3>
                  <p className="text-gray-900 text-sm mb-4 line-clamp-2">
                    {template.description || 'No description'}
                  </p>
                  {template.category && (
                    <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded mb-3">
                      {template.category}
                    </span>
                  )}
                  {session ? (
                    <Link
                      href={`/editor?templateId=${template.id}`}
                      className="block w-full text-center px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                    >
                      Use Template
                    </Link>
                  ) : (
                    <Link
                      href="/auth/signin"
                      className="block w-full text-center px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition"
                    >
                      Sign In to Use
                    </Link>
                  )}
                </div>
              </div>
            )})}
          </div>
        )}
      </div>
    </div>
  )
}
