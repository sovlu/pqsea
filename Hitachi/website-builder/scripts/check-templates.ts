import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function checkTemplates() {
  try {
    const templates = await prisma.template.findMany({
      select: {
        id: true,
        name: true,
        thumbnail: true,
        category: true,
        sourceFile: true
      },
      take: 5
    })
    
    console.log('\n📊 Sample templates:', templates.length)
    console.log(JSON.stringify(templates, null, 2))
  } catch (error) {
    console.error('Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

checkTemplates()
