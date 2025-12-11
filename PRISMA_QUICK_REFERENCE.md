# Prisma Singleton - Quick Reference Card

## 📍 Implementation Location

**File**: `src/server/db.ts`

## 🔧 Basic Usage

### Import
```typescript
import { prisma } from "~/server/db";
// or
import { db } from "~/server/db"; // Same instance
```

### Query Example
```typescript
const users = await prisma.user.findMany();
```

## 📝 How It Works

### The Pattern
```typescript
declare global {
  var prisma: PrismaClient | undefined;
}

export const prisma = global.prisma ?? createPrismaClient();

if (env.NODE_ENV !== "production") {
  global.prisma = prisma;
}
```

### What This Does
- **Development**: Reuses same instance across hot reloads
- **Production**: Creates fresh instance per deployment
- **Result**: No connection exhaustion, optimal performance

## 📚 Usage in tRPC Router

### Method 1: Via Context (Recommended)
```typescript
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";

export const myRouter = createTRPCRouter({
  getData: protectedProcedure
    .query(async ({ ctx }) => {
      // ctx.db is the singleton
      return await ctx.db.user.findMany();
    }),
});
```

### Method 2: Direct Import
```typescript
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";
import { prisma } from "~/server/db";

export const myRouter = createTRPCRouter({
  getData: protectedProcedure
    .query(async () => {
      return await prisma.user.findMany();
    }),
});
```

## 🎯 Common Operations

### Create
```typescript
const user = await prisma.user.create({
  data: { email: "test@example.com", fullName: "Test User", country: "US" }
});
```

### Read
```typescript
const user = await prisma.user.findUnique({
  where: { id: "123" }
});
```

### Update
```typescript
const user = await prisma.user.update({
  where: { id: "123" },
  data: { fullName: "New Name" }
});
```

### Delete
```typescript
await prisma.user.delete({
  where: { id: "123" }
});
```

### Transaction
```typescript
await prisma.$transaction([
  prisma.user.create({ data: userData }),
  prisma.restaurant.create({ data: restaurantData })
]);
```

## 🔗 Supabase/pgBouncer Setup

### Environment Variables
```env
# Pooled connection (for app)
DATABASE_URL="postgresql://user:pass@db.supabase.co:6543/postgres?pgbouncer=true"

# Direct connection (for migrations)
DIRECT_URL="postgresql://user:pass@db.supabase.co:5432/postgres"
```

### Schema Configuration
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}
```

## ✅ Best Practices

### Do's ✅
- Always import from `~/server/db`
- Use in server-side code only (tRPC, API routes, Server Actions)
- Handle errors gracefully
- Use transactions for related operations

### Don'ts ❌
- Don't create new PrismaClient instances
- Don't use in client components
- Don't forget to disconnect in standalone scripts

## 🧪 Type Safety

### Inferred Types
```typescript
const user = await prisma.user.findUnique({
  where: { id: "123" }
});
// user is typed as: User | null
```

### Include Relations
```typescript
const restaurant = await prisma.restaurant.findUnique({
  where: { id: "123" },
  include: { categories: true }
});
// restaurant.categories is fully typed!
```

### Select Specific Fields
```typescript
const user = await prisma.user.findUnique({
  where: { id: "123" },
  select: { id: true, email: true }
});
// user only has id and email properties
```

## 🚀 Performance Tips

### Select Only What You Need
```typescript
// ✅ Good
const users = await prisma.user.findMany({
  select: { id: true, email: true }
});

// ❌ Avoid
const users = await prisma.user.findMany(); // Fetches all fields
```

### Use Pagination
```typescript
const users = await prisma.user.findMany({
  take: 10,
  skip: (page - 1) * 10
});
```

### Batch Operations
```typescript
// ✅ Good
await prisma.user.createMany({
  data: [{ email: "1@test.com" }, { email: "2@test.com" }]
});

// ❌ Avoid
await prisma.user.create({ data: { email: "1@test.com" } });
await prisma.user.create({ data: { email: "2@test.com" } });
```

## 🔍 Debugging

### Enable Query Logging
Already configured in `createPrismaClient()`:
```typescript
log: env.NODE_ENV === "development" 
  ? ["query", "error", "warn"] 
  : ["error"]
```

### Check Active Connections
```typescript
const result = await prisma.$queryRaw`
  SELECT count(*) FROM pg_stat_activity 
  WHERE datname = current_database()
`;
```

## 📖 Full Documentation

See `PRISMA_SINGLETON.md` for:
- Complete implementation details
- Advanced examples
- Troubleshooting guide
- Supabase setup instructions
- Security best practices

## 🎓 Quick Start Checklist

- [x] Prisma client refactored with singleton pattern
- [x] TypeScript types properly configured
- [x] Global declaration for development
- [x] Compatible with Supabase/pgBouncer
- [x] Works in all tRPC routers
- [x] Production build successful

## 💡 Key Takeaway

Just import and use:
```typescript
import { prisma } from "~/server/db";

const data = await prisma.yourModel.findMany();
```

The singleton pattern handles everything automatically! 🎉

