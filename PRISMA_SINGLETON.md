# Prisma Singleton Pattern Implementation

## Overview

The Prisma client is now implemented using a singleton pattern to prevent multiple instances during development hot reloads while maintaining optimal performance in production.

---

## Implementation

### File: `src/server/db.ts`

```typescript
import { PrismaClient } from "../../generated/prisma";
import { env } from "~/env";

// Global type declaration for TypeScript
declare global {
  var prisma: PrismaClient | undefined;
}

const createPrismaClient = () =>
  new PrismaClient({
    log:
      env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
    datasources: {
      db: {
        url: env.DATABASE_URL,
      },
    },
  });

// Singleton pattern: reuse instance in development
export const prisma =
  global.prisma ??
  createPrismaClient();

// In development, store instance globally to survive hot reloads
if (env.NODE_ENV !== "production") {
  global.prisma = prisma;
}

// Export as 'db' for backward compatibility
export const db = prisma;
```

---

## How It Works

### 1. **Global Declaration**
```typescript
declare global {
  var prisma: PrismaClient | undefined;
}
```
- Extends the global namespace with TypeScript typing
- Prevents type errors when accessing `global.prisma`
- Only exists at compile time (no runtime overhead)

### 2. **Singleton Logic**
```typescript
export const prisma =
  global.prisma ??
  createPrismaClient();
```
- **First run**: `global.prisma` is undefined → creates new instance
- **Subsequent hot reloads**: `global.prisma` exists → reuses instance
- **Production**: Always creates fresh instance (no global persistence)

### 3. **Development Storage**
```typescript
if (env.NODE_ENV !== "production") {
  global.prisma = prisma;
}
```
- In development: stores instance globally between hot reloads
- In production: skips global storage (creates fresh per deployment)

### 4. **Backward Compatibility**
```typescript
export const db = prisma;
```
- Maintains existing import pattern: `import { db } from "~/server/db"`
- Can now also use: `import { prisma } from "~/server/db"`

---

## Usage Examples

### Example 1: Basic tRPC Router

```typescript
import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";
import { prisma } from "~/server/db";

export const exampleRouter = createTRPCRouter({
  getAll: publicProcedure
    .query(async () => {
      const items = await prisma.post.findMany({
        orderBy: { createdAt: "desc" },
      });
      return items;
    }),

  getById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      const item = await prisma.post.findUnique({
        where: { id: input.id },
      });
      return item;
    }),

  create: publicProcedure
    .input(z.object({ name: z.string() }))
    .mutation(async ({ input }) => {
      const newItem = await prisma.post.create({
        data: { name: input.name },
      });
      return newItem;
    }),
});
```

### Example 2: Using in Context (Current Pattern)

**File**: `src/server/api/trpc.ts`

```typescript
import { db } from "~/server/db";

export const createTRPCContext = async (opts: { headers: Headers }) => {
  return {
    db, // Same singleton instance
    ...opts,
  };
};
```

**File**: `src/server/api/routers/users.ts`

```typescript
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";

export const usersRouter = createTRPCRouter({
  getProfile: protectedProcedure
    .query(async ({ ctx }) => {
      // Using db from context
      const user = await ctx.db.user.findUnique({
        where: { id: ctx.user.userId },
      });
      return user;
    }),
});
```

### Example 3: Direct Import (Alternative)

```typescript
import { prisma } from "~/server/db";

export const myFunction = async () => {
  // Direct prisma usage
  const count = await prisma.user.count();
  
  // Transaction example
  const result = await prisma.$transaction([
    prisma.user.create({ data: { email: "test@example.com" } }),
    prisma.post.create({ data: { title: "Hello" } }),
  ]);
  
  return result;
};
```

### Example 4: Server Actions (Next.js 14+)

```typescript
"use server";

import { prisma } from "~/server/db";

export async function createPost(title: string) {
  const post = await prisma.post.create({
    data: { title },
  });
  return post;
}
```

### Example 5: API Route Handler

```typescript
import { NextResponse } from "next/server";
import { prisma } from "~/server/db";

export async function GET() {
  const posts = await prisma.post.findMany();
  return NextResponse.json(posts);
}

export async function POST(request: Request) {
  const body = await request.json();
  
  const post = await prisma.post.create({
    data: body,
  });
  
  return NextResponse.json(post);
}
```

---

## Supabase + pgBouncer Compatibility

### Connection Pooling Configuration

For Supabase with pgBouncer, use this DATABASE_URL format:

```env
# Direct connection (for migrations)
DATABASE_URL="postgresql://user:pass@db.supabase.co:5432/postgres"

# Pooled connection (for app queries)
DATABASE_URL="postgresql://user:pass@db.supabase.co:6543/postgres?pgbouncer=true"
```

### Connection Pool Settings

Update `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  directUrl = env("DIRECT_URL") // For migrations
}
```

Add to `.env`:

```env
# Pooled connection for app
DATABASE_URL="postgresql://user:pass@db.supabase.co:6543/postgres?pgbouncer=true&connection_limit=1"

# Direct connection for migrations
DIRECT_URL="postgresql://user:pass@db.supabase.co:5432/postgres"
```

### Optimized Client Configuration

```typescript
const createPrismaClient = () =>
  new PrismaClient({
    log: env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
    datasources: {
      db: {
        url: env.DATABASE_URL,
      },
    },
    // Supabase/pgBouncer optimizations
    datasourceUrl: env.DATABASE_URL,
  });
```

---

## Benefits

### ✅ Development
- **Prevents connection exhaustion** during hot reloads
- **Faster rebuilds** - reuses existing connection pool
- **Better DX** - no database connection errors on save
- **Query logging** - see all SQL queries in console

### ✅ Production
- **Fresh instances** - no stale connections
- **Optimal performance** - proper connection pooling
- **Resource efficiency** - connections closed properly
- **No global state** - clean per-deployment setup

### ✅ Type Safety
- **Full TypeScript support** - typed Prisma Client
- **IntelliSense** - autocomplete for queries
- **Compile-time checks** - catch errors early
- **Type inference** - automatic return types

---

## Testing

### Verify Singleton in Development

```typescript
// Test file: src/test/prisma-singleton.test.ts
import { prisma as prisma1 } from "~/server/db";
import { prisma as prisma2 } from "~/server/db";

console.log(prisma1 === prisma2); // Should be: true
```

### Check Connection Count

```typescript
import { prisma } from "~/server/db";

async function checkConnections() {
  const result = await prisma.$queryRaw`
    SELECT count(*) FROM pg_stat_activity 
    WHERE datname = current_database();
  `;
  console.log("Active connections:", result);
}
```

---

## Common Issues & Solutions

### Issue 1: "Too many connections"

**Problem**: Multiple Prisma instances created

**Solution**: Ensure singleton pattern is correctly implemented

```typescript
// ❌ Wrong - creates new instance
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// ✅ Correct - uses singleton
import { prisma } from "~/server/db";
```

### Issue 2: Hot reload issues

**Problem**: Prisma Client not updating after schema changes

**Solution**: 
```bash
# Regenerate client
npm run postinstall
# or
npx prisma generate

# Then restart dev server
npm run dev
```

### Issue 3: Type errors with global

**Problem**: TypeScript doesn't recognize `global.prisma`

**Solution**: Ensure `declare global` is present in `db.ts`

```typescript
declare global {
  var prisma: PrismaClient | undefined;
}
```

### Issue 4: pgBouncer transaction mode errors

**Problem**: Some Prisma features don't work with pgBouncer

**Solution**: Use `directUrl` for migrations and transactions

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")       // Pooled
  directUrl = env("DIRECT_URL")         // Direct
}
```

---

## Migration Usage

### With pgBouncer

```bash
# Use direct connection for migrations
DATABASE_URL="postgresql://direct-connection" npx prisma migrate dev

# Or use directUrl from schema
npx prisma migrate dev
```

### Schema Changes

```bash
# After changing schema.prisma
npx prisma generate    # Regenerate client
npm run dev           # Restart server (auto-reuses singleton)
```

---

## Environment Variables

### Required

```env
DATABASE_URL="postgresql://user:pass@host:port/database"
```

### Optional (for Supabase)

```env
DIRECT_URL="postgresql://user:pass@host:5432/database"
```

### Example Production (Vercel)

```env
DATABASE_URL="postgresql://user:pass@db.supabase.co:6543/postgres?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://user:pass@db.supabase.co:5432/postgres"
```

---

## Best Practices

### ✅ Do's

1. **Always import from `~/server/db`**
   ```typescript
   import { prisma } from "~/server/db";
   ```

2. **Use in server-side code only**
   - tRPC routers ✓
   - API routes ✓
   - Server Actions ✓
   - Server Components ✓

3. **Graceful error handling**
   ```typescript
   try {
     const data = await prisma.user.findMany();
     return data;
   } catch (error) {
     console.error("Database error:", error);
     throw new Error("Failed to fetch users");
   }
   ```

4. **Use transactions for related operations**
   ```typescript
   await prisma.$transaction([
     prisma.user.create({ data: userData }),
     prisma.profile.create({ data: profileData }),
   ]);
   ```

### ❌ Don'ts

1. **Don't create new instances**
   ```typescript
   // ❌ Wrong
   const prisma = new PrismaClient();
   
   // ✅ Correct
   import { prisma } from "~/server/db";
   ```

2. **Don't use in client components**
   ```typescript
   // ❌ Wrong - client component
   "use client";
   import { prisma } from "~/server/db"; // Error!
   
   // ✅ Correct - use tRPC
   import { api } from "~/trpc/react";
   const { data } = api.users.getAll.useQuery();
   ```

3. **Don't forget to close connections in standalone scripts**
   ```typescript
   // ✅ Correct
   async function script() {
     await prisma.user.findMany();
     await prisma.$disconnect(); // Important!
   }
   ```

---

## Performance Tips

### 1. Connection Pooling

```typescript
// Already configured in singleton
const createPrismaClient = () =>
  new PrismaClient({
    // Default pool size: min 2, max 10
    // Adjust based on your needs
  });
```

### 2. Query Optimization

```typescript
// ✅ Select only needed fields
const users = await prisma.user.findMany({
  select: {
    id: true,
    name: true,
    email: true,
  },
});

// ✅ Use pagination
const users = await prisma.user.findMany({
  take: 10,
  skip: (page - 1) * 10,
});

// ✅ Use indexes
// Add to schema.prisma:
// @@index([email])
```

### 3. Batch Operations

```typescript
// ✅ Use createMany instead of multiple creates
await prisma.user.createMany({
  data: [
    { email: "user1@example.com" },
    { email: "user2@example.com" },
  ],
});
```

---

## Summary

The singleton Prisma client:

✅ **Prevents connection issues** in development
✅ **Optimizes performance** in production  
✅ **Type-safe** with full TypeScript support
✅ **Compatible** with Supabase/pgBouncer
✅ **Simple to use** - just import and query

**Usage**: `import { prisma } from "~/server/db"`

**That's it! The singleton pattern handles everything else automatically.** 🎉

