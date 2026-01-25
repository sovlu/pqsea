# Website Builder Platform

A Next.js platform where users can select HTML templates, edit them with Claude AI, and deploy to individual hostnames.

## Architecture
- **Templates**: Sourced from /lesson/content folder
- **AI Editing**: Claude API integration for content modification
- **Multi-tenant**: Individual hostnames/subdomains per user site
- **Database**: Prisma + PostgreSQL for user data, sites, templates
- **Auth**: NextAuth.js for user authentication

## Stack
- Next.js 14+ (App Router)
- TypeScript
- Tailwind CSS
- Prisma ORM
- Anthropic Claude API
- NextAuth.js

## Key Features
1. Template gallery from HTML files
2. AI-powered content editor
3. Dynamic routing for user sites
4. Site management dashboard
5. Template customization system
