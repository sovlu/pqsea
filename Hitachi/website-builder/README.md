# Website Builder Platform

A Next.js platform where users can select HTML templates from the Hitachi lesson content, edit them with Claude AI, and deploy to individual hostnames.

## Features

- 🎨 **Template Gallery** - Browse templates from `/lesson/content` HTML files
- 🤖 **AI-Powered Editing** - Edit content using Claude AI with natural language instructions
- 🌐 **Multi-tenant Hosting** - Each user site gets its own unique hostname/URL
- 👤 **User Authentication** - Secure login with NextAuth.js
- 💾 **Database Management** - PostgreSQL with Prisma ORM

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js
- **AI Integration**: Anthropic Claude API

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Update with your credentials:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/website_builder"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"
ANTHROPIC_API_KEY="your-anthropic-api-key"
```

### 3. Setup Database

```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 4. Run Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/
│   ├── api/              # API routes
│   ├── dashboard/        # User dashboard
│   ├── editor/           # Site editor with AI
│   ├── sites/[hostname]/ # Dynamic user sites
│   └── templates/        # Template gallery
├── components/           # React components
├── lib/                  # Utilities
└── prisma/              # Database schema
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `NEXTAUTH_SECRET` | Yes | NextAuth encryption secret |
| `ANTHROPIC_API_KEY` | Yes | Claude API key |

## License

MIT


Add your API keys to .env:

Generate NEXTAUTH_SECRET: openssl rand -base64 32
Add your ANTHROPIC_API_KEY from https://console.anthropic.com/
Test the workflow:

Browse templates at /templates
Select a template and customize it
Use AI editing with natural language
Save to a unique hostname
View your site at /sites/[your-hostname]
The database connection error is now resolved! 🚀

 pkill -f "next dev" 2>/dev/null; sleep 1; npm run dev