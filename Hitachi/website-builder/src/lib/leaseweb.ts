/**
 * Leaseweb Domain API Integration
 * Documentation: https://developer.leaseweb.com/
 */

const LEASEWEB_API_URL = 'https://api.leaseweb.com/v2'
const LEASEWEB_API_KEY = process.env.LEASEWEB_API_KEY

interface DomainAvailability {
  domain: string
  available: boolean
  price?: number
  currency?: string
}

interface DomainRegistration {
  domain: string
  registrant: {
    firstName: string
    lastName: string
    email: string
    phone: string
    organization?: string
    address: string
    city: string
    state: string
    postalCode: string
    country: string
  }
  nameservers: string[]
  autoRenew?: boolean
}

export class LeasewebDomainService {
  private apiKey: string
  private baseUrl: string

  constructor() {
    if (!LEASEWEB_API_KEY) {
      throw new Error('LEASEWEB_API_KEY is not configured')
    }
    this.apiKey = LEASEWEB_API_KEY
    this.baseUrl = LEASEWEB_API_URL
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'X-Lsw-Auth': this.apiKey,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Unknown error' }))
      throw new Error(error.message || `Leaseweb API error: ${response.status}`)
    }

    return response.json()
  }

  /**
   * Check if a domain is available for registration
   */
  async checkAvailability(domain: string): Promise<DomainAvailability> {
    try {
      const data = await this.request(`/domains/check/${encodeURIComponent(domain)}`)
      return {
        domain,
        available: data.available,
        price: data.price,
        currency: data.currency || 'USD',
      }
    } catch (error) {
      console.error('Domain availability check failed:', error)
      throw error
    }
  }

  /**
   * Check multiple domains at once
   */
  async checkMultipleAvailability(domains: string[]): Promise<DomainAvailability[]> {
    try {
      const data = await this.request('/domains/check', {
        method: 'POST',
        body: JSON.stringify({ domains }),
      })
      return data.results || []
    } catch (error) {
      console.error('Multiple domain check failed:', error)
      throw error
    }
  }

  /**
   * Register a new domain
   */
  async registerDomain(registration: DomainRegistration): Promise<any> {
    try {
      const data = await this.request('/domains/register', {
        method: 'POST',
        body: JSON.stringify(registration),
      })
      return data
    } catch (error) {
      console.error('Domain registration failed:', error)
      throw error
    }
  }

  /**
   * Get domain information
   */
  async getDomain(domain: string): Promise<any> {
    try {
      const data = await this.request(`/domains/${encodeURIComponent(domain)}`)
      return data
    } catch (error) {
      console.error('Failed to get domain info:', error)
      throw error
    }
  }

  /**
   * Update domain nameservers
   */
  async updateNameservers(domain: string, nameservers: string[]): Promise<any> {
    try {
      const data = await this.request(`/domains/${encodeURIComponent(domain)}/nameservers`, {
        method: 'PUT',
        body: JSON.stringify({ nameservers }),
      })
      return data
    } catch (error) {
      console.error('Failed to update nameservers:', error)
      throw error
    }
  }

  /**
   * Update DNS records
   */
  async updateDNSRecords(domain: string, records: any[]): Promise<any> {
    try {
      const data = await this.request(`/domains/${encodeURIComponent(domain)}/dns`, {
        method: 'PUT',
        body: JSON.stringify({ records }),
      })
      return data
    } catch (error) {
      console.error('Failed to update DNS records:', error)
      throw error
    }
  }

  /**
   * Auto-configure DNS for platform
   */
  async autoConfigureDNS(domain: string, serverIP: string): Promise<any> {
    const records = [
      {
        type: 'A',
        name: '@',
        content: serverIP,
        ttl: 3600,
      },
      {
        type: 'A',
        name: 'www',
        content: serverIP,
        ttl: 3600,
      },
    ]

    return this.updateDNSRecords(domain, records)
  }

  /**
   * List all registered domains
   */
  async listDomains(): Promise<any[]> {
    try {
      const data = await this.request('/domains')
      return data.domains || []
    } catch (error) {
      console.error('Failed to list domains:', error)
      throw error
    }
  }

  /**
   * Renew a domain
   */
  async renewDomain(domain: string, years: number = 1): Promise<any> {
    try {
      const data = await this.request(`/domains/${encodeURIComponent(domain)}/renew`, {
        method: 'POST',
        body: JSON.stringify({ period: years }),
      })
      return data
    } catch (error) {
      console.error('Failed to renew domain:', error)
      throw error
    }
  }
}

// Export singleton instance
export const leasewebDomains = new LeasewebDomainService()
