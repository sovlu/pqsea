'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'

export default function AdvancedDemoPage() {
  const { data: session } = useSession()
  const [activeDemo, setActiveDemo] = useState<string>('overview')
  const [excelFile, setExcelFile] = useState<File | null>(null)
  const [excelData, setExcelData] = useState<any[]>([])

  const handleExcelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setExcelFile(file)

    // Preview upload
    const formData = new FormData()
    formData.append('file', file)
    formData.append('siteId', 'demo-site')
    formData.append('name', file.name)

    try {
      const response = await fetch('/api/datasources', {
        method: 'PUT',
        body: formData
      })

      const result = await response.json()
      if (result.preview) {
        setExcelData(result.preview)
      }
    } catch (error) {
      console.error('Upload error:', error)
    }
  }

  const demos = [
    {
      id: 'overview',
      title: '📊 Platform Overview',
      description: 'Complete capabilities of advanced AI generation'
    },
    {
      id: 'multipage',
      title: '🗂️ Multi-Page Websites',
      description: 'Generate complete websites with navigation'
    },
    {
      id: 'charts',
      title: '📈 Data Visualization',
      description: 'Interactive charts and graphs'
    },
    {
      id: 'excel',
      title: '📊 Excel Import',
      description: 'Upload Excel files and create dashboards'
    },
    {
      id: 'api',
      title: '🌐 External APIs',
      description: 'Fetch live data from external sources'
    }
  ]

  const examplePrompts = {
    multipage: [
      'Create a 5-page business website with home, about, services, portfolio, and contact pages with sticky navigation',
      'Build a restaurant website with menu, locations, reservations, and gallery pages',
      'Generate a personal portfolio with projects showcase, blog, and contact form'
    ],
    charts: [
      'Create a sales dashboard with bar chart for monthly revenue, line chart for trends, and pie chart for product categories',
      'Build analytics dashboard showing user growth, engagement metrics, and conversion funnel',
      'Generate financial report with revenue trends, expense breakdown, and profit margins'
    ],
    excel: [
      'Upload my sales data and create interactive dashboard with regional comparison and product performance',
      'Import employee data and generate HR analytics with department distribution and salary ranges',
      'Load inventory Excel file and create stock level alerts and reorder recommendations'
    ],
    api: [
      'Create weather dashboard fetching data from OpenWeather API with 7-day forecast and interactive maps',
      'Build stock tracker pulling real-time data from Alpha Vantage with price charts and news feed',
      'Generate cryptocurrency dashboard with live prices, market cap charts, and trending coins'
    ]
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Navigation */}
      <nav className="bg-white shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/dashboard" className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Website Builder Pro
            </Link>
            <div className="flex items-center space-x-6">
              <Link href="/templates" className="text-gray-600 hover:text-blue-600">Templates</Link>
              <Link href="/dashboard" className="text-gray-600 hover:text-blue-600">Dashboard</Link>
              {session && <span className="text-sm text-gray-500">{session.user?.email}</span>}
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            Advanced AI Generation Demo
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Experience the power of Claude AI to generate complete applications with data visualization, multi-page sites, and external integrations
          </p>
        </div>

        {/* Demo Tabs */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {demos.map(demo => (
            <button
              key={demo.id}
              onClick={() => setActiveDemo(demo.id)}
              className={`px-6 py-3 rounded-lg font-medium transition ${
                activeDemo === demo.id
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:shadow-md'
              }`}
            >
              {demo.title}
            </button>
          ))}
        </div>

        {/* Demo Content */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {activeDemo === 'overview' && (
            <div>
              <h2 className="text-3xl font-bold mb-6">🚀 What You Can Build</h2>
              <div className="grid md:grid-cols-2 gap-8">
                <div className="border-l-4 border-blue-500 pl-6">
                  <h3 className="text-xl font-bold mb-3">Multi-Page Applications</h3>
                  <ul className="space-y-2 text-gray-600">
                    <li>✅ Complete websites with navigation</li>
                    <li>✅ Business sites, portfolios, blogs</li>
                    <li>✅ E-commerce storefronts</li>
                    <li>✅ Landing pages with forms</li>
                  </ul>
                </div>
                <div className="border-l-4 border-purple-500 pl-6">
                  <h3 className="text-xl font-bold mb-3">Data Visualization</h3>
                  <ul className="space-y-2 text-gray-600">
                    <li>✅ Interactive charts (Chart.js, Plotly)</li>
                    <li>✅ Real-time dashboards</li>
                    <li>✅ Excel data import</li>
                    <li>✅ API data integration</li>
                  </ul>
                </div>
                <div className="border-l-4 border-pink-500 pl-6">
                  <h3 className="text-xl font-bold mb-3">External Integrations</h3>
                  <ul className="space-y-2 text-gray-600">
                    <li>✅ Weather, stocks, news APIs</li>
                    <li>✅ Database connections</li>
                    <li>✅ Google Sheets integration</li>
                    <li>✅ Real-time data updates</li>
                  </ul>
                </div>
                <div className="border-l-4 border-green-500 pl-6">
                  <h3 className="text-xl font-bold mb-3">Professional Features</h3>
                  <ul className="space-y-2 text-gray-600">
                    <li>✅ Responsive design</li>
                    <li>✅ Animations & interactions</li>
                    <li>✅ SEO optimized</li>
                    <li>✅ Production-ready code</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeDemo === 'multipage' && (
            <div>
              <h2 className="text-3xl font-bold mb-6">🗂️ Multi-Page Website Generation</h2>
              <p className="text-gray-600 mb-6">
                Generate complete websites with multiple pages and navigation. Claude AI creates consistent headers, footers, and menus across all pages.
              </p>
              
              <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6 mb-6">
                <h3 className="font-bold mb-4">Example Prompts:</h3>
                <div className="space-y-3">
                  {examplePrompts.multipage.map((prompt, i) => (
                    <div key={i} className="bg-white rounded-lg p-4 shadow-sm">
                      <p className="text-gray-700">💬 "{prompt}"</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-yellow-50 border-l-4 border-yellow-500 p-6 rounded">
                <h4 className="font-bold mb-2">How It Works:</h4>
                <ol className="list-decimal list-inside space-y-2 text-gray-700">
                  <li>Specify number of pages and their purposes</li>
                  <li>Claude generates HTML for each page</li>
                  <li>Automatic navigation menu creation</li>
                  <li>Consistent styling across pages</li>
                  <li>Internal linking and routing</li>
                </ol>
              </div>
            </div>
          )}

          {activeDemo === 'charts' && (
            <div>
              <h2 className="text-3xl font-bold mb-6">📈 Interactive Data Visualization</h2>
              <p className="text-gray-600 mb-6">
                Create stunning interactive charts and dashboards. Claude automatically includes the necessary libraries and generates responsive visualizations.
              </p>
              
              <div className="grid md:grid-cols-3 gap-6 mb-6">
                <div className="bg-blue-50 rounded-xl p-6 text-center">
                  <div className="text-4xl mb-3">📊</div>
                  <h3 className="font-bold mb-2">Chart.js</h3>
                  <p className="text-sm text-gray-600">Bar, line, pie, doughnut, radar charts</p>
                </div>
                <div className="bg-purple-50 rounded-xl p-6 text-center">
                  <div className="text-4xl mb-3">📉</div>
                  <h3 className="font-bold mb-2">Plotly</h3>
                  <p className="text-sm text-gray-600">3D graphs, heatmaps, scientific plots</p>
                </div>
                <div className="bg-pink-50 rounded-xl p-6 text-center">
                  <div className="text-4xl mb-3">📈</div>
                  <h3 className="font-bold mb-2">ApexCharts</h3>
                  <p className="text-sm text-gray-600">Modern animated interactive charts</p>
                </div>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6">
                <h3 className="font-bold mb-4">Example Prompts:</h3>
                <div className="space-y-3">
                  {examplePrompts.charts.map((prompt, i) => (
                    <div key={i} className="bg-white rounded-lg p-4 shadow-sm">
                      <p className="text-gray-700">💬 "{prompt}"</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeDemo === 'excel' && (
            <div>
              <h2 className="text-3xl font-bold mb-6">📊 Excel Data Import & Visualization</h2>
              <p className="text-gray-600 mb-6">
                Upload Excel files and instantly generate interactive dashboards. Your data is parsed and visualized automatically.
              </p>
              
              <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-xl p-8 mb-6">
                <h3 className="font-bold mb-4 text-lg">Try It Now:</h3>
                <div className="flex items-center space-x-4">
                  <input
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleExcelUpload}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer"
                  />
                </div>
                {excelFile && (
                  <div className="mt-4 p-4 bg-white rounded-lg">
                    <p className="font-medium">✅ Uploaded: {excelFile.name}</p>
                    {excelData.length > 0 && (
                      <div className="mt-3">
                        <p className="text-sm text-gray-600 mb-2">Preview (first 5 rows):</p>
                        <div className="overflow-x-auto">
                          <table className="min-w-full text-sm">
                            <thead className="bg-gray-50">
                              <tr>
                                {Object.keys(excelData[0] || {}).map(key => (
                                  <th key={key} className="px-3 py-2 text-left font-medium">{key}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {excelData.slice(0, 5).map((row, i) => (
                                <tr key={i} className="border-t">
                                  {Object.values(row).map((val: any, j) => (
                                    <td key={j} className="px-3 py-2">{val}</td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6">
                <h3 className="font-bold mb-4">Example Prompts:</h3>
                <div className="space-y-3">
                  {examplePrompts.excel.map((prompt, i) => (
                    <div key={i} className="bg-white rounded-lg p-4 shadow-sm">
                      <p className="text-gray-700">💬 "{prompt}"</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeDemo === 'api' && (
            <div>
              <h2 className="text-3xl font-bold mb-6">🌐 External API Integration</h2>
              <p className="text-gray-600 mb-6">
                Generate applications that fetch live data from external APIs. Claude creates the complete integration code including error handling and loading states.
              </p>
              
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div className="bg-blue-50 rounded-xl p-6">
                  <h3 className="font-bold mb-3">🌤️ Weather APIs</h3>
                  <ul className="text-sm text-gray-700 space-y-2">
                    <li>• OpenWeather API</li>
                    <li>• WeatherAPI</li>
                    <li>• Tomorrow.io</li>
                  </ul>
                </div>
                <div className="bg-green-50 rounded-xl p-6">
                  <h3 className="font-bold mb-3">📈 Financial APIs</h3>
                  <ul className="text-sm text-gray-700 space-y-2">
                    <li>• Alpha Vantage</li>
                    <li>• CoinGecko</li>
                    <li>• Yahoo Finance</li>
                  </ul>
                </div>
                <div className="bg-purple-50 rounded-xl p-6">
                  <h3 className="font-bold mb-3">📰 News APIs</h3>
                  <ul className="text-sm text-gray-700 space-y-2">
                    <li>• NewsAPI</li>
                    <li>• Guardian API</li>
                    <li>• NYT API</li>
                  </ul>
                </div>
                <div className="bg-pink-50 rounded-xl p-6">
                  <h3 className="font-bold mb-3">🗺️ Maps & Location</h3>
                  <ul className="text-sm text-gray-700 space-y-2">
                    <li>• Google Maps</li>
                    <li>• Mapbox</li>
                    <li>• Geolocation APIs</li>
                  </ul>
                </div>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6">
                <h3 className="font-bold mb-4">Example Prompts:</h3>
                <div className="space-y-3">
                  {examplePrompts.api.map((prompt, i) => (
                    <div key={i} className="bg-white rounded-lg p-4 shadow-sm">
                      <p className="text-gray-700">💬 "{prompt}"</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
          <Link
            href="/editor"
            className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold py-4 px-12 rounded-full hover:shadow-2xl transform hover:scale-105 transition"
          >
            Start Building Now →
          </Link>
          <p className="mt-4 text-gray-600">No coding required. Just describe what you want!</p>
        </div>
      </div>
    </div>
  )
}
