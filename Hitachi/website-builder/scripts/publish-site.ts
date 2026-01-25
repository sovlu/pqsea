import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function publishSite() {
  const hostname = process.argv[2]

  if (!hostname) {
    console.error('Usage: npm run publish:site <hostname>')
    console.error('Example: npm run publish:site test')
    process.exit(1)
  }

  try {
    const site = await prisma.site.findUnique({
      where: { hostname }
    })

    if (!site) {
      console.error(`❌ Site with hostname "${hostname}" not found!`)
      process.exit(1)
    }

    const updated = await prisma.site.update({
      where: { hostname },
      data: { published: true }
    })

    console.log(`✅ Site "${updated.name}" is now published!`)
    console.log(`🌐 Visit: http://localhost:3000/sites/${updated.hostname}`)
  } catch (error) {
    console.error('Error publishing site:', error instanceof Error ? error.message : String(error))
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

publishSite()
