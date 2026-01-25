import { prisma } from '@/lib/prisma'
import { notFound, redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function SitePage({
  params,
}: {
  params: Promise<{ hostname: string }>
}) {
  const { hostname } = await params
  
  const site = await prisma.site.findUnique({
    where: { hostname }
  })

  if (!site || !site.published) {
    notFound()
  }

  // Use iframe to render the HTML content without hydration issues
  return (
    <div className="w-full h-screen">
      <iframe
        srcDoc={site.htmlContent}
        className="w-full h-full border-0"
        sandbox="allow-scripts allow-same-origin allow-forms"
        title={site.name}
      />
    </div>
  )
}

export async function generateStaticParams() {
  // Return empty array during build - sites will be generated dynamically
  return []
}
