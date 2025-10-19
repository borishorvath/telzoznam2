# Telephone Number Lookup Service

This is a Next.js application for a telephone number lookup service where users can search for phone number owners, pay via Stripe, and receive results via email.

## Development Status

For information about the current implementation status and what still needs to be done, please see [README-DEVELOPMENT.md](file:///e:/biznis/telzoznam/README-DEVELOPMENT.md).

## Project Overview

A telephone number lookup service where users search for phone number owners, pay via Stripe, and receive results via email.

## Tech Stack

- Frontend/Backend: Next.js 14+ (App Router)
- Database: Supabase (PostgreSQL)
- Payment: Stripe
- Email: Resend or SendGrid
- Deployment: Vercel

## Quick Start

1. Set up your environment variables in `.env.local`
2. Run database migrations
3. Install dependencies: `pnpm install`
4. Run the development server: `pnpm dev`

## Directory Structure

```
.
├── app/                 # Next.js app router pages and API routes
├── components/          # React components
├── lib/                 # Utility libraries
├── db/                  # Database migrations and documentation
├── scripts/             # Utility scripts
├── GUIDE.md             # Complete setup guide
├── QUICKOVERVIEW.md     # Project overview
├── PROGRESS.md          # Implementation progress
└── README-DEVELOPMENT.md # Development status and next steps
```

## Documentation

- [GUIDE.md](file:///e:/biznis/telzoznam/GUIDE.md) - Complete setup guide
- [QUICKOVERVIEW.md](file:///e:/biznis/telzoznam/QUICKOVERVIEW.md) - Project overview
- [PROGRESS.md](file:///e:/biznis/telzoznam/PROGRESS.md) - Implementation progress
- [README-DEVELOPMENT.md](file:///e:/biznis/telzoznam/README-DEVELOPMENT.md) - Development status and next steps
- [db/README.md](file:///e:/biznis/telzoznam/db/README.md) - Database migration documentation