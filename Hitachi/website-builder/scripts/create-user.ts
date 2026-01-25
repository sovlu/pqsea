import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function createUser() {
  const email = process.argv[2]
  const password = process.argv[3]
  const name = process.argv[4] || 'Test User'

  if (!email || !password) {
    console.error('Usage: npm run create:user <email> <password> [name]')
    console.error('Example: npm run create:user user@example.com mypassword "John Doe"')
    process.exit(1)
  }

  try {
    // Check if user already exists
    const existing = await prisma.user.findUnique({
      where: { email }
    })

    if (existing) {
      console.error(`❌ User with email ${email} already exists!`)
      process.exit(1)
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        name,
        password: hashedPassword
      }
    })

    console.log(`✅ User created successfully!`)
    console.log(`📧 Email: ${user.email}`)
    console.log(`👤 Name: ${user.name}`)
    console.log(`\n🔐 You can now login at: http://localhost:3000/api/auth/signin`)
  } catch (error) {
    console.error('Error creating user:', error instanceof Error ? error.message : String(error))
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

createUser()
