import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'

interface CustomDomainPageProps {
  params: Promise<{ domain: string }>
}

export default async function CustomDomainPage({ params }: CustomDomainPageProps) {
  const { domain } = await params
  
  // Look up the site by custom domain
  const site = await prisma.site.findUnique({
    where: { customDomain: domain },
    include: {
      User: true,
      Template: true
    }
  })

  if (!site || !site.published) {
    notFound()
  }

  return (
    <html lang="en">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>{site.name}</title>
        <meta name="description" content={`${site.name} - Powered by Website Builder`} />
      </head>
      <body style={{ margin: 0, padding: 0, width: '100%', height: '100vh' }}>
        <iframe
          srcDoc={site.htmlContent}
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
            display: 'block'
          }}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
          title={site.name}
        />
      </body>
    </html>
  )
}

// Disable static generation for this dynamic route
export const dynamic = 'force-dynamic'
