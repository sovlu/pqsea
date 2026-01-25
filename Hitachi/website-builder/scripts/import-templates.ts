import { PrismaClient } from '@prisma/client'
import fs from 'fs/promises'
import path from 'path'

const prisma = new PrismaClient()

async function importTemplates() {
  console.log('Starting template import from lesson/content...')
  
  const contentDir = path.join(process.cwd(), '..', 'lesson', 'content')
  
  try {
    const folders = await fs.readdir(contentDir)
    let importedCount = 0
    
    for (const folder of folders) {
      const folderPath = path.join(contentDir, folder)
      const stat = await fs.stat(folderPath)
      
      if (!stat.isDirectory()) continue
      
      try {
        const files = await fs.readdir(folderPath)
        
        for (const file of files) {
          if (file.endsWith('.htm') || file.endsWith('.html')) {
            const filePath = path.join(folderPath, file)
            const htmlContent = await fs.readFile(filePath, 'utf-8')
            
            // Create template name from filename
            const name = file.replace(/\.(htm|html)$/, '').replace(/_/g, ' ')
            
            await prisma.template.create({
              data: {
                name: name,
                description: `Template from ${folder}/${file}`,
                htmlContent,
                category: folder,
                sourceFile: `lesson/content/${folder}/${file}`
              }
            })
            
            importedCount++
            console.log(`✓ Imported: ${folder}/${file}`)
          }
        }
      } catch (error) {
        console.warn(`Skipping folder ${folder}:`, error instanceof Error ? error.message : String(error))
      }
    }
    
    console.log(`\n✅ Successfully imported ${importedCount} templates!`)
  } catch (error) {
    console.error('Error importing templates:', error instanceof Error ? error.message : String(error))
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

importTemplates()
