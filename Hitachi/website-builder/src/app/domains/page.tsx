'use client'

import { useState } from 'react'
import Link from 'next/link'

interface DomainSearchResult {
  domain: string
  available: boolean
  price?: number
  currency?: string
}

export default function DomainSearchPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [results, setResults] = useState<DomainSearchResult[]>([])
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null)

  const popularTLDs = ['.com', '.net', '.org', '.io', '.co', '.app', '.dev', '.ai']

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      alert('Please enter a domain name')
      return
    }

    setSearching(true)
    try {
      // Remove any existing TLD from search query
      const baseDomain = searchQuery.replace(/\.(com|net|org|io|co|app|dev|ai|xyz)$/i, '')
      
      // Generate domain variants with different TLDs
      const domains = popularTLDs.map(tld => `${baseDomain}${tld}`)

      const response = await fetch('/api/domains/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domains })
      })

      if (!response.ok) throw new Error('Search failed')

      const data = await response.json()
      setResults(data.results || [])
    } catch (error) {
      console.error('Search error:', error)
      alert('Failed to search domains')
    } finally {
      setSearching(false)
    }
  }

  const handleRegister = (domain: string) => {
    setSelectedDomain(domain)
    // Open registration form (implement this next)
    alert(`Registration for ${domain} - Feature coming soon!\n\nThis will open a form to collect registrant information and process payment.`)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-blue-600 hover:text-blue-700">
            Website Builder
          </Link>
          <div className="flex gap-4 items-center">
            <Link href="/templates" className="text-gray-700 hover:text-gray-900">
              Templates
            </Link>
            <Link href="/domains" className="text-gray-700 hover:text-gray-900 font-semibold">
              Domains
            </Link>
            <Link href="/dashboard" className="text-gray-700 hover:text-gray-900">
              Dashboard
            </Link>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Find Your Perfect Domain
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Search and register domains instantly with automatic DNS configuration
          </p>
        </div>

        {/* Search Box */}
        <div className="max-w-3xl mx-auto mb-12">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="flex gap-4">
              <input
                type="text"
                placeholder="Enter your domain name (e.g., mybusiness)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="flex-1 px-6 py-4 text-lg border-2 border-gray-300 rounded-lg focus:border-blue-600 focus:outline-none"
              />
              <button
                onClick={handleSearch}
                disabled={searching}
                className="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400 font-semibold text-lg"
              >
                {searching ? 'Searching...' : 'Search'}
              </button>
            </div>
            
            <div className="flex flex-wrap gap-2 mt-4">
              <span className="text-sm text-gray-600">Popular:</span>
              {popularTLDs.map(tld => (
                <button
                  key={tld}
                  onClick={() => setSearchQuery(prev => prev.replace(/\.(com|net|org|io|co|app|dev|ai|xyz)$/i, '') + tld)}
                  className="px-3 py-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 text-sm"
                >
                  {tld}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results */}
        {results.length > 0 && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Search Results</h2>
            <div className="space-y-4">
              {results.map((result) => (
                <div
                  key={result.domain}
                  className="bg-white rounded-lg shadow p-6 flex justify-between items-center"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-3 h-3 rounded-full ${result.available ? 'bg-green-500' : 'bg-red-500'}`} />
                    <div>
                      <p className="text-xl font-semibold text-gray-900">{result.domain}</p>
                      <p className="text-sm text-gray-600">
                        {result.available ? '✓ Available' : '✗ Not Available'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6">
                    {result.available && result.price && (
                      <div className="text-right">
                        <p className="text-2xl font-bold text-gray-900">
                          ${result.price}
                        </p>
                        <p className="text-sm text-gray-600">/year</p>
                      </div>
                    )}
                    
                    {result.available ? (
                      <button
                        onClick={() => handleRegister(result.domain)}
                        className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold"
                      >
                        Register
                      </button>
                    ) : (
                      <button
                        disabled
                        className="px-6 py-3 bg-gray-300 text-gray-600 rounded-lg cursor-not-allowed font-semibold"
                      >
                        Unavailable
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Features */}
        {results.length === 0 && (
          <div className="max-w-5xl mx-auto mt-16">
            <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
              Why Choose Our Domain Service?
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-4xl mb-4">⚡</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Instant Registration
                </h3>
                <p className="text-gray-600">
                  Register your domain in seconds with our streamlined process
                </p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-4xl mb-4">🔧</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Auto DNS Setup
                </h3>
                <p className="text-gray-600">
                  Automatic DNS configuration - your site works immediately
                </p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-4xl mb-4">🔒</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Free WHOIS Privacy
                </h3>
                <p className="text-gray-600">
                  Protect your personal information with included privacy protection
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
