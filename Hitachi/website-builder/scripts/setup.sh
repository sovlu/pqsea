#!/bin/bash

echo "🚀 Setting up Website Builder Platform..."

# Check if .env exists
if [ ! -f .env ]; then
  echo "❌ Error: .env file not found!"
  echo "Please create .env file with required variables:"
  echo "  - DATABASE_URL"
  echo "  - NEXTAUTH_SECRET"
  echo "  - ANTHROPIC_API_KEY"
  exit 1
fi

# Generate Prisma Client
echo "📦 Generating Prisma Client..."
npx prisma generate

# Run migrations
echo "🗄️  Running database migrations..."
npx prisma migrate dev --name init

# Import templates (optional)
read -p "📄 Import templates from lesson/content? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
  echo "📥 Importing templates..."
  npx ts-node scripts/import-templates.ts
fi

echo "✅ Setup complete!"
echo ""
echo "🎉 You can now run the development server:"
echo "   npm run dev"
echo ""
echo "📝 Don't forget to:"
echo "   1. Set NEXTAUTH_SECRET in .env (run: openssl rand -base64 32)"
echo "   2. Set ANTHROPIC_API_KEY in .env"
echo "   3. Update DATABASE_URL if needed"
