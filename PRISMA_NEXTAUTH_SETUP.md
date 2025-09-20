# Prisma + NextAuth Setup

This project now includes Prisma with a User model and NextAuth.js integration.

## Setup Complete ✅

The following has been configured:

### 1. Dependencies Installed

- `prisma` - Prisma ORM
- `@prisma/client` - Prisma client
- `next-auth` - NextAuth.js authentication
- `@auth/prisma-adapter` - NextAuth Prisma adapter

### 2. Database Schema

- User model with NextAuth.js required fields
- Account, Session, and VerificationToken models for NextAuth
- PostgreSQL database connection configured

### 3. Authentication Configuration

- NextAuth.js configured with Prisma adapter
- Credentials provider setup (ready for custom login)
- Session management with JWT strategy
- Custom sign-in/sign-up pages configured

### 4. Environment Variables

- Database URL: `postgresql://bot:password@localhost:5432/bot?schema=public`
- NextAuth URL: `http://localhost:3000`
- NextAuth Secret: Configured (change in production)

## Usage

### Database Commands

```bash
npm run db:generate  # Generate Prisma client
npm run db:migrate   # Run migrations
npm run db:push      # Push schema changes
npm run db:studio    # Open Prisma Studio
```

### Authentication in Components

```tsx
import { useSession, signIn, signOut } from "next-auth/react";

export function MyComponent() {
    const { data: session } = useSession();

    if (session) {
        return <p>Welcome {session.user?.email}!</p>;
    }

    return <button onClick={() => signIn()}>Sign In</button>;
}
```

### Server-side Authentication

```tsx
import { getCurrentUser, requireAuth } from "@/lib/auth-utils";

// Get current user (can be null)
const user = await getCurrentUser();

// Require authentication (throws if not authenticated)
const user = await requireAuth();
```

## Next Steps

1. **Start the database**: `docker-compose up -d`
2. **Run the development server**: `npm run dev`
3. **Add OAuth providers** (Google, GitHub, etc.) in `lib/auth.ts`
4. **Implement password hashing** for credentials provider
5. **Add user registration** functionality
6. **Protect routes** with authentication middleware

## Files Created/Modified

- `prisma/schema.prisma` - Database schema
- `lib/auth.ts` - NextAuth configuration
- `lib/prisma.ts` - Prisma client instance
- `lib/auth-utils.ts` - Authentication utilities
- `app/api/auth/[...nextauth]/route.ts` - NextAuth API routes
- `app/providers.tsx` - Updated with SessionProvider
- `components/AuthExample/index.tsx` - Example auth component
- `.env` - Environment variables
- `package.json` - Added Prisma scripts
