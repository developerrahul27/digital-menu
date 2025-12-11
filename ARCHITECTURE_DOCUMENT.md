# Digital Menu Management System
## Architecture & Approach Document

---

## 1. Project Overview

The Digital Menu Management System is a production-ready web application that enables restaurant owners to create, manage, and share digital menus with their customers. Built using the modern T3 Stack, the system provides a comprehensive solution for menu management with public-facing digital menus accessible via QR codes or shareable links.

### Main Features Implemented

- **Passwordless Authentication**: Email-based OTP (One-Time Password) verification system
- **Multi-Restaurant Management**: Users can create and manage multiple restaurants
- **Category Management**: Organize menu items into logical categories with custom ordering
- **Dish Management**: Full CRUD operations for dishes with rich metadata
- **Image Upload**: Integration with Supabase storage for dish images
- **QR Code Generation**: Client-side QR code generation for menu sharing
- **Public Menu Viewer**: Mobile-first responsive menu display with smooth navigation
- **Real-time UI Updates**: Optimistic updates with tRPC mutations

### Modules and Components Overview

- **Authentication Module**: OTP generation, email delivery, JWT token management
- **Restaurant Module**: Restaurant CRUD operations with slug-based public access
- **Category Module**: Category management with ordering support
- **Dish Module**: Dish management with multi-category assignment
- **Storage Module**: Image upload and management via Supabase
- **UI Components**: Reusable shadcn/ui components for consistent design

---

## 2. System Architecture

### High-Level Architecture

The system follows a modern full-stack architecture using Next.js 15 with the App Router, implementing a clear separation between client and server concerns. The architecture consists of:

1. **Client Layer**: Next.js React components with client-side state management
2. **API Layer**: tRPC for type-safe API communication
3. **Server Layer**: Server-side business logic and data validation
4. **Data Layer**: PostgreSQL database managed through Prisma ORM
5. **Storage Layer**: Supabase for image storage and delivery

### Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["Client Layer (Browser)"]
        UI[React Components]
        Auth[Auth Context]
        TRPCClient[tRPC Client]
        RQ[React Query]
    end

    subgraph API["API Layer"]
        TRPCAPI[tRPC API Routes]
        Upload[Upload API Route]
    end

    subgraph Server["Server Layer"]
        AuthRouter[Auth Router]
        RestRouter[Restaurant Router]
        CatRouter[Category Router]
        DishRouter[Dish Router]
        JWT[JWT Utilities]
        Email[Email Service]
        OTP[OTP Generator]
    end

    subgraph Data["Data Layer"]
        Prisma[Prisma Client]
        PG[(PostgreSQL)]
    end

    subgraph Storage["Storage Layer"]
        Supabase[Supabase Storage]
    end

    UI --> Auth
    UI --> TRPCClient
    TRPCClient --> RQ
    TRPCClient --> TRPCAPI
    UI --> Upload
    
    TRPCAPI --> AuthRouter
    TRPCAPI --> RestRouter
    TRPCAPI --> CatRouter
    TRPCAPI --> DishRouter
    
    AuthRouter --> JWT
    AuthRouter --> Email
    AuthRouter --> OTP
    
    RestRouter --> Prisma
    CatRouter --> Prisma
    DishRouter --> Prisma
    AuthRouter --> Prisma
    
    Prisma --> PG
    
    Upload --> Supabase
```

### Data Flow Description

**Client → Server → Database Flow:**

1. User interacts with UI components
2. UI components trigger tRPC mutations/queries via React hooks
3. tRPC client serializes data with SuperJSON and sends HTTP request
4. tRPC server receives request and validates authentication via JWT
5. Request is routed to appropriate router (auth, restaurants, categories, dishes)
6. Router validates input using Zod schemas
7. Business logic executes with Prisma database queries
8. Response is serialized and sent back to client
9. React Query updates cache and re-renders UI

**Image Upload Flow:**

1. User selects image in ImageUpload component
2. Client validates file type and size (< 5MB, JPEG/PNG/WebP)
3. FormData is sent to `/api/upload` REST endpoint
4. Server validates file again
5. Server uploads to Supabase storage using service role key
6. Supabase returns public URL
7. URL is stored in dish record in database

---

## 3. Tech Stack

### Core Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **Next.js** | 15.2.3 | Full-stack React framework with App Router |
| **React** | 19.0.0 | UI component library |
| **TypeScript** | 5.8.2 | Type-safe JavaScript |
| **tRPC** | 11.0.0 | End-to-end type-safe API layer |
| **Prisma** | 6.6.0 | Type-safe ORM for database access |
| **PostgreSQL** | - | Relational database |
| **Tailwind CSS** | 4.0.15 | Utility-first CSS framework |

### Supporting Libraries

| Library | Purpose in Project |
|---------|-------------------|
| **@tanstack/react-query** | Client-side data fetching and caching |
| **@supabase/supabase-js** | Supabase storage client for image uploads |
| **zod** | Runtime type validation and schema definition |
| **jose** | JWT signing and verification (modern, edge-compatible) |
| **nodemailer** | SMTP email delivery for OTP codes |
| **nanoid** | Secure random ID generation for OTP codes |
| **qrcode** | Client-side QR code generation |
| **react-hook-form** | Form state management with validation |
| **superjson** | Enhanced JSON serialization (Date, BigInt support) |
| **shadcn/ui** | Accessible, customizable UI components |

### Why Each Technology Was Chosen

- **Next.js 15**: Provides App Router for modern React patterns, built-in API routes, server components, and optimized production builds
- **tRPC**: Eliminates need for REST/GraphQL schemas; automatic type inference from server to client
- **Prisma**: Type-safe database queries, automatic migrations, excellent TypeScript integration
- **Jose**: Modern JWT library that works in edge runtime (unlike jsonwebtoken)
- **Supabase**: Reliable storage with built-in CDN, easy public URL generation
- **Zod**: Runtime validation that integrates seamlessly with tRPC and TypeScript
- **shadcn/ui**: Component source code is part of the project, fully customizable

---

## 4. Codebase Structure

### Directory Structure

```
digital-menu/
├── src/
│   ├── app/                          # Next.js App Router pages
│   │   ├── _components/             # Page-specific components
│   │   ├── api/
│   │   │   ├── trpc/[trpc]/route.ts  # tRPC API handler
│   │   │   └── upload/route.ts       # Image upload endpoint
│   │   ├── auth/page.tsx             # Authentication page
│   │   ├── menu/[slug]/page.tsx      # Public menu viewer
│   │   ├── r/[restaurantId]/menu/    # Menu management page
│   │   ├── layout.tsx                # Root layout with providers
│   │   └── page.tsx                  # Dashboard (restaurant list)
│   ├── components/
│   │   ├── ImageUpload.tsx           # Image upload component
│   │   └── ui/                       # shadcn/ui components
│   ├── lib/
│   │   ├── auth.tsx                  # Client-side auth context
│   │   ├── supabaseClient.ts         # Client-side Supabase
│   │   ├── supabaseServer.ts         # Server-side Supabase
│   │   ├── trpc-client.ts            # tRPC client utilities
│   │   └── utils.ts                  # General utilities
│   ├── server/
│   │   ├── api/
│   │   │   ├── routers/              # tRPC routers
│   │   │   │   ├── auth.ts           # Authentication endpoints
│   │   │   │   ├── categories.ts     # Category CRUD
│   │   │   │   ├── dishes.ts         # Dish CRUD
│   │   │   │   └── restaurants.ts    # Restaurant CRUD
│   │   │   ├── root.ts               # Main router composition
│   │   │   └── trpc.ts               # tRPC initialization
│   │   ├── utils/
│   │   │   ├── email.ts              # Email sending logic
│   │   │   ├── jwt.ts                # JWT utilities
│   │   │   └── otp.ts                # OTP generation
│   │   └── db.ts                     # Prisma client singleton
│   ├── trpc/
│   │   ├── query-client.ts           # React Query configuration
│   │   ├── react.tsx                 # tRPC React provider
│   │   └── server.ts                 # Server-side tRPC caller
│   ├── styles/
│   │   └── globals.css               # Global styles
│   ├── env.js                        # Environment variable validation
│   └── middleware.ts                 # Next.js middleware
├── prisma/
│   └── schema.prisma                 # Database schema
├── generated/
│   └── prisma/                       # Generated Prisma client
├── package.json
├── next.config.js
├── tsconfig.json
└── tailwind.config.js
```

### Key Directories Explained

**`src/app/`**: Contains all Next.js pages and API routes. Uses App Router file-based routing.

**`src/components/`**: Reusable UI components. The `ui/` subdirectory contains shadcn/ui components.

**`src/lib/`**: Client-side utilities and context providers, including authentication logic.

**`src/server/`**: Server-only code including tRPC routers, database access, and business logic.

**`src/trpc/`**: tRPC configuration for both client and server sides.

**`prisma/`**: Database schema definition. The `generated/` folder contains the auto-generated Prisma client.

### Important Files

| File Path | Purpose |
|-----------|---------|
| `src/env.js` | Type-safe environment variable validation using `@t3-oss/env-nextjs` |
| `src/server/db.ts` | Prisma client singleton pattern to prevent connection pool exhaustion |
| `src/server/api/trpc.ts` | tRPC context creation, error formatting, and procedure definitions |
| `src/server/api/root.ts` | Main router that combines all sub-routers |
| `src/lib/auth.tsx` | Client-side authentication context with localStorage persistence |
| `src/middleware.ts` | Next.js middleware for route handling |
| `next.config.js` | Next.js configuration including image domain allowlist |

---

## 5. Feature Breakdown

### 5.1 User Authentication Flow

**Implementation**: Passwordless OTP-based authentication

**Files**:
- `src/app/auth/page.tsx` - Authentication UI
- `src/server/api/routers/auth.ts` - Auth logic
- `src/server/utils/otp.ts` - OTP generation
- `src/server/utils/email.ts` - Email delivery
- `src/server/utils/jwt.ts` - JWT token management
- `src/lib/auth.tsx` - Client-side auth state

**Flow**:

```mermaid
sequenceDiagram
    participant User
    participant UI as Auth Page
    participant API as Auth Router
    participant Email as Email Service
    participant DB as Database
    participant JWT as JWT Service

    User->>UI: Enter email + optional (fullName, country)
    UI->>API: auth.requestCode
    API->>DB: Check if user exists
    API->>DB: Create verification code
    API->>Email: Send OTP email
    Email-->>User: Email with 6-digit code
    User->>UI: Enter verification code
    UI->>API: auth.verifyCode
    API->>DB: Validate code & expiry
    alt Code valid
        API->>DB: Create user if new
        API->>JWT: Sign token
        API-->>UI: Return token + user data
        UI->>UI: Store in localStorage
        UI->>User: Redirect to dashboard
    else Code invalid
        API-->>UI: Error message
    end
```

**Key Features**:
- 6-digit numeric OTP generated using `nanoid` with custom alphabet
- OTP expires after 10 minutes
- New users provide fullName and country on first login
- JWT tokens valid for 30 days
- Tokens stored in localStorage and sent via Authorization header

### 5.2 Restaurant Management

**Implementation**: Multi-restaurant support with unique slugs

**Files**:
- `src/app/page.tsx` - Restaurant dashboard
- `src/server/api/routers/restaurants.ts` - Restaurant CRUD

**Features**:
- Create restaurant with name, location, and optional custom slug
- Auto-generate slug from name if not provided
- Slug validation ensures uniqueness
- Ownership verification on all operations
- Public access via slug at `/menu/[slug]`

**Code Reference** (`src/server/api/routers/restaurants.ts`):
- `getAll`: Lists user's restaurants
- `getById`: Protected endpoint with ownership check
- `getBySlug`: Public endpoint for menu viewing
- `create`: Slug generation and uniqueness validation
- `update`: Allows name, location, slug changes
- `delete`: Cascading delete removes categories and dishes

### 5.3 Category Management

**Implementation**: Ordered categories for organizing dishes

**Files**:
- `src/app/r/[restaurantId]/menu/page.tsx` - Category UI
- `src/server/api/routers/categories.ts` - Category operations

**Features**:
- Categories have names and order values
- Auto-increment order when creating new categories
- Manual reordering via `reorder` procedure
- Dish count displayed via Prisma `_count`
- Ownership verified through restaurant relationship

**Key Procedures**:
- `getByRestaurant`: Returns ordered categories with dish counts
- `create`: Auto-assigns next order value
- `update`: Change name or order
- `delete`: Removes category from all dishes (cascading)
- `reorder`: Bulk update category order

### 5.4 Dish Management

**Implementation**: Rich dish metadata with multi-category support

**Files**:
- `src/app/r/[restaurantId]/menu/page.tsx` - Dish CRUD UI
- `src/server/api/routers/dishes.ts` - Dish operations

**Dish Properties**:
- Name (required)
- Description (required)
- Price (required, float)
- Image URL (optional)
- Spice level (optional, 0-5)
- Multiple category assignments (many-to-many)

**Features**:
- Create and edit dishes with form validation
- Category selection with badge UI
- Image upload integration
- Old image deletion when replacing
- Ownership verification via restaurant

**Key Procedures**:
- `getByRestaurant`: Lists all dishes with categories
- `getById`: Single dish details
- `create`: Creates dish with category associations
- `update`: Handles category reassignment and image replacement
- `delete`: Removes dish and associations

### 5.5 Image Upload with Supabase Storage

**Implementation**: Server-side upload to Supabase with client-side preview

**Files**:
- `src/components/ImageUpload.tsx` - Upload UI component
- `src/app/api/upload/route.ts` - Upload API endpoint
- `src/lib/supabaseClient.ts` - Client-side Supabase
- `src/lib/supabaseServer.ts` - Server-side Supabase with service key

**Upload Flow**:

```mermaid
sequenceDiagram
    participant User
    participant Component as ImageUpload
    participant API as /api/upload
    participant Supabase as Supabase Storage
    participant DB as Database

    User->>Component: Select image file
    Component->>Component: Validate (type, size)
    Component->>Component: Show preview (FileReader)
    User->>Component: Click "Upload"
    Component->>API: POST FormData
    API->>API: Server validation
    API->>Supabase: Upload with service key
    Supabase-->>API: Return storage path
    API->>Supabase: Get public URL
    API-->>Component: Return public URL
    Component->>Component: Update state
    User->>User: Save dish form
    Component->>DB: Store URL in dish record
```

**Validation**:
- Client-side: File type (JPEG/PNG/WebP), size (<5MB)
- Server-side: Same validations repeated for security
- Unique filename: `random-timestamp.ext`

**Storage Configuration**:
- Bucket name: `dish-images`
- Public access enabled
- Cache control: 3600 seconds
- Service role key used for server uploads
- Anon key available but not used (service key more secure)

**Security**:
- Service key only used on server (not exposed to client)
- Image deletion handled server-side via `deleteDishImage()`

### 5.6 QR Code Generation

**Implementation**: Client-side QR code generation with dialog

**Files**:
- `src/app/menu/[slug]/page.tsx` - Public menu page with QR code

**Features**:
- Generates QR code from current page URL
- Displays in modal dialog
- Copy-to-clipboard functionality
- 300x300 pixel QR code with 2px margin

**Code Reference** (`src/app/menu/[slug]/page.tsx` lines 29-36):
```typescript
useEffect(() => {
  if (typeof window !== "undefined") {
    const url = window.location.href;
    QRCode.toDataURL(url, { width: 300, margin: 2 })
      .then(setQrCodeUrl)
      .catch(console.error);
  }
}, []);
```

### 5.7 Public Menu Viewer UI

**Implementation**: Mobile-first responsive menu with smart navigation

**Files**:
- `src/app/menu/[slug]/page.tsx` - Public menu interface

**UI Features**:

1. **Sticky Header**: Restaurant name and location always visible
2. **Sticky Category Header**: Shows current category while scrolling (positioned below main header)
3. **Floating Menu Button**: Fixed bottom-right button for category navigation
4. **Smooth Scrolling**: Animated scroll to category sections
5. **Active Category Tracking**: Scroll listener updates active category
6. **Sheet Navigation**: Slide-out menu for category quick access
7. **Responsive Design**: Card-based layout with images

**Navigation Implementation**:
- Uses `useRef` to track category section positions
- Scroll event listener calculates active section
- Offset adjustment for sticky headers (100px)
- Smooth scroll behavior on category click

**Dish Display**:
- Card layout with optional image (96x96px)
- Name, description, price prominently displayed
- Spice level shown with chili emoji indicators
- Hover effects for interactivity

### 5.8 Shared UI Components (shadcn/ui)

**Implementation**: Radix UI primitives with custom Tailwind styling

**Components Used**:

| Component | Usage | File Location |
|-----------|-------|---------------|
| `Button` | Actions, navigation | `src/components/ui/button.tsx` |
| `Card` | Content containers | `src/components/ui/card.tsx` |
| `Dialog` | Modals for forms | `src/components/ui/dialog.tsx` |
| `Sheet` | Side panels | `src/components/ui/sheet.tsx` |
| `Input` | Text fields | `src/components/ui/input.tsx` |
| `Label` | Form labels | `src/components/ui/label.tsx` |
| `Textarea` | Multi-line input | `src/components/ui/textarea.tsx` |
| `Select` | Dropdowns | `src/components/ui/select.tsx` |
| `Badge` | Tags, status | `src/components/ui/badge.tsx` |
| `Form` | Form utilities | `src/components/ui/form.tsx` |

**Benefits**:
- Fully accessible (ARIA support)
- Customizable with Tailwind
- Source code owned (not npm package)
- Consistent design system

---

## 6. API Layer Documentation (tRPC)

### tRPC Setup

**Initialization** (`src/server/api/trpc.ts`):
- Context includes `db` (Prisma client) and `user` (JWT payload)
- SuperJSON transformer for Date/BigInt serialization
- Zod error formatting for validation failures
- Two procedure types: `publicProcedure` and `protectedProcedure`

**Authentication**:
```typescript
export const protectedProcedure = t.procedure
  .use(async ({ ctx, next }) => {
    if (!ctx.user) {
      throw new TRPCError({ code: "UNAUTHORIZED" });
    }
    return next({ ctx: { user: ctx.user } });
  });
```

### Router Structure

**Main Router** (`src/server/api/root.ts`):
```typescript
export const appRouter = createTRPCRouter({
  auth: authRouter,
  restaurants: restaurantsRouter,
  categories: categoriesRouter,
  dishes: dishesRouter,
});
```

### 6.1 Auth Router (`src/server/api/routers/auth.ts`)

#### `auth.requestCode`

**Type**: Mutation (public)

**Input Schema**:
```typescript
z.object({
  email: z.string().email(),
  fullName: z.string().min(2).optional(),
  country: z.string().min(2).optional(),
})
```

**Logic**:
1. Generate 6-digit OTP with 10-minute expiry
2. Check if user exists by email
3. Create verification code record (with or without userId)
4. Send email with OTP
5. Return success message

**Output**:
```typescript
{ success: true, message: "Verification code sent to your email" }
```

#### `auth.verifyCode`

**Type**: Mutation (public)

**Input Schema**:
```typescript
z.object({
  email: z.string().email(),
  code: z.string().length(6),
  fullName: z.string().min(2).optional(),
  country: z.string().min(2).optional(),
})
```

**Logic**:
1. Find valid, unexpired verification code
2. Mark code as verified
3. Create user if doesn't exist (requires fullName, country)
4. Sign JWT token (30-day expiry)
5. Return token and user data

**Output**:
```typescript
{
  token: string,
  user: {
    id: string,
    email: string,
    fullName: string,
    country: string,
  }
}
```

#### `auth.me`

**Type**: Query (protected)

**Input**: None

**Logic**: Fetch current user from database using JWT userId

**Output**: User object (id, email, fullName, country)

### 6.2 Restaurants Router (`src/server/api/routers/restaurants.ts`)

#### `restaurants.getAll`

**Type**: Query (protected)

**Input**: None

**Logic**: List all restaurants owned by current user, ordered by creation date (descending)

**Output**: Array of Restaurant objects

#### `restaurants.getById`

**Type**: Query (protected)

**Input**:
```typescript
z.object({ id: z.string() })
```

**Logic**: Fetch restaurant with categories (ordered), verify ownership

**Output**: Restaurant with categories array

#### `restaurants.getBySlug`

**Type**: Query (public)

**Input**:
```typescript
z.object({ slug: z.string() })
```

**Logic**: Fetch restaurant by slug with full menu data (categories → dishes)

**Output**: Restaurant with nested categories and dishes

**Key Feature**: Public endpoint enables menu viewing without authentication

#### `restaurants.create`

**Type**: Mutation (protected)

**Input**:
```typescript
z.object({
  name: z.string().min(2),
  location: z.string().min(2),
  slug: z.string().optional(),
})
```

**Logic**:
1. Generate slug from name if not provided
2. Check slug uniqueness
3. Create restaurant with current userId

**Slug Generation**:
```typescript
function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
```

**Output**: Created Restaurant object

#### `restaurants.update`

**Type**: Mutation (protected)

**Input**:
```typescript
z.object({
  id: z.string(),
  name: z.string().min(2).optional(),
  location: z.string().min(2).optional(),
  slug: z.string().optional(),
})
```

**Logic**: Verify ownership, check new slug uniqueness if changing, update fields

**Output**: Updated Restaurant object

#### `restaurants.delete`

**Type**: Mutation (protected)

**Input**:
```typescript
z.object({ id: z.string() })
```

**Logic**: Verify ownership, delete restaurant (cascades to categories and dishes)

**Output**: `{ success: true }`

### 6.3 Categories Router (`src/server/api/routers/categories.ts`)

#### `categories.getByRestaurant`

**Type**: Query (protected)

**Input**:
```typescript
z.object({ restaurantId: z.string() })
```

**Logic**: Verify restaurant ownership, fetch categories with dish counts

**Output**: Array of Category objects with `_count.dishes`

#### `categories.create`

**Type**: Mutation (protected)

**Input**:
```typescript
z.object({
  restaurantId: z.string(),
  name: z.string().min(2),
  order: z.number().optional(),
})
```

**Logic**:
1. Verify restaurant ownership
2. Find max order value in restaurant
3. Create category with order = max + 1 (or provided value)

**Output**: Created Category object

#### `categories.update`

**Type**: Mutation (protected)

**Input**:
```typescript
z.object({
  id: z.string(),
  name: z.string().min(2).optional(),
  order: z.number().optional(),
})
```

**Logic**: Verify ownership via restaurant relation, update fields

**Output**: Updated Category object

#### `categories.delete`

**Type**: Mutation (protected)

**Input**:
```typescript
z.object({ id: z.string() })
```

**Logic**: Verify ownership, delete category (cascades to DishCategory junction)

**Output**: `{ success: true }`

#### `categories.reorder`

**Type**: Mutation (protected)

**Input**:
```typescript
z.object({
  restaurantId: z.string(),
  categoryIds: z.array(z.string()),
})
```

**Logic**: Verify ownership, update order field for each category based on array index

**Output**: `{ success: true }`

**Use Case**: Drag-and-drop reordering in UI

### 6.4 Dishes Router (`src/server/api/routers/dishes.ts`)

#### `dishes.getByRestaurant`

**Type**: Query (protected)

**Input**:
```typescript
z.object({ restaurantId: z.string() })
```

**Logic**: Verify ownership, fetch dishes with category relations

**Output**: Array of Dish objects with categories

#### `dishes.getById`

**Type**: Query (protected)

**Input**:
```typescript
z.object({ id: z.string() })
```

**Logic**: Fetch dish with categories, verify restaurant ownership

**Output**: Dish object with categories

#### `dishes.create`

**Type**: Mutation (protected)

**Input**:
```typescript
z.object({
  restaurantId: z.string(),
  name: z.string().min(2),
  description: z.string(),
  imageUrl: z.string().url().optional(),
  price: z.number().min(0),
  spiceLevel: z.number().min(0).max(5).optional(),
  categoryIds: z.array(z.string()),
})
```

**Logic**:
1. Verify restaurant ownership
2. Validate all categoryIds belong to restaurant
3. Create dish with nested category associations

**Output**: Created Dish with categories

#### `dishes.update`

**Type**: Mutation (protected)

**Input**:
```typescript
z.object({
  id: z.string(),
  name: z.string().min(2).optional(),
  description: z.string().optional(),
  imageUrl: z.string().url().nullable().optional(),
  price: z.number().min(0).optional(),
  spiceLevel: z.number().min(0).max(5).nullable().optional(),
  categoryIds: z.array(z.string()).optional(),
  deleteOldImage: z.string().optional(),
})
```

**Logic**:
1. Verify ownership
2. Delete old image if `deleteOldImage` provided
3. If categoryIds provided, delete all existing associations and create new ones
4. Update dish fields

**Output**: Updated Dish with categories

#### `dishes.delete`

**Type**: Mutation (protected)

**Input**:
```typescript
z.object({ id: z.string() })
```

**Logic**: Verify ownership, delete dish (cascades to DishCategory)

**Output**: `{ success: true }`

**Helper Function**:
```typescript
async function verifyRestaurantAccess(
  db: typeof dbType,
  restaurantId: string,
  userId: string,
)
```
Reusable ownership verification to reduce code duplication.

---

## 7. Database Architecture (Prisma)

### Schema Overview

**File**: `prisma/schema.prisma`

**Generator Configuration**:
```prisma
generator client {
  provider = "prisma-client-js"
  output   = "../generated/prisma"
}
```
Custom output path keeps generated client organized.

**Datasource**:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

### Models

#### User Model

```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  fullName  String
  country   String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  restaurants       Restaurant[]
  verificationCodes VerificationCode[]

  @@index([email])
}
```

**Fields**:
- `id`: CUID primary key (Collision-resistant Unique ID)
- `email`: Unique identifier for authentication
- `fullName`: User's display name
- `country`: User's country (collected at signup)
- `createdAt`, `updatedAt`: Automatic timestamps

**Relations**:
- One-to-many with Restaurant
- One-to-many with VerificationCode

**Indexes**: Email indexed for fast lookups during authentication

#### VerificationCode Model

```prisma
model VerificationCode {
  id        String   @id @default(cuid())
  userId    String?
  email     String
  code      String
  expiresAt DateTime
  verified  Boolean  @default(false)
  createdAt DateTime @default(now())

  user User? @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([email])
  @@index([code])
}
```

**Purpose**: Stores OTP codes for authentication

**Fields**:
- `userId`: Optional (null for new users)
- `email`: Email address (not necessarily unique in this table)
- `code`: 6-digit OTP
- `expiresAt`: Expiration timestamp (10 minutes from creation)
- `verified`: Flag to prevent code reuse

**Relations**: Optional many-to-one with User

**Indexes**: Email and code indexed for fast validation queries

**Cascade Behavior**: Deletes when user is deleted

#### Restaurant Model

```prisma
model Restaurant {
  id        String   @id @default(cuid())
  name      String
  location  String
  slug      String   @unique
  userId    String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  user       User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  categories Category[]

  @@index([userId])
  @@index([slug])
}
```

**Fields**:
- `slug`: URL-safe unique identifier for public access
- `userId`: Owner reference

**Relations**:
- Many-to-one with User
- One-to-many with Category

**Indexes**: UserId for owner queries, slug for public access

**Unique Constraints**: Slug must be globally unique

#### Category Model

```prisma
model Category {
  id           String   @id @default(cuid())
  name         String
  restaurantId String
  order        Int      @default(0)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  restaurant Restaurant     @relation(fields: [restaurantId], references: [id], onDelete: Cascade)
  dishes     DishCategory[]

  @@index([restaurantId])
}
```

**Fields**:
- `order`: Integer for custom ordering (default 0)
- `restaurantId`: Parent restaurant

**Relations**:
- Many-to-one with Restaurant
- One-to-many with DishCategory (junction table)

**Cascade Behavior**: Deletes when restaurant is deleted

#### Dish Model

```prisma
model Dish {
  id           String   @id @default(cuid())
  name         String
  description  String
  imageUrl     String?
  price        Float
  spiceLevel   Int?
  restaurantId String
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  categories DishCategory[]

  @@index([restaurantId])
}
```

**Fields**:
- `price`: Float for decimal prices
- `imageUrl`: Optional Supabase storage URL
- `spiceLevel`: Optional 0-5 rating
- `restaurantId`: For query optimization and ownership

**Relations**: One-to-many with DishCategory

**Note**: No direct foreign key to Category (uses junction table)

#### DishCategory Model (Junction Table)

```prisma
model DishCategory {
  id         String   @id @default(cuid())
  dishId     String
  categoryId String
  createdAt  DateTime @default(now())

  dish     Dish     @relation(fields: [dishId], references: [id], onDelete: Cascade)
  category Category @relation(fields: [categoryId], references: [id], onDelete: Cascade)

  @@unique([dishId, categoryId])
  @@index([dishId])
  @@index([categoryId])
}
```

**Purpose**: Many-to-many relationship between Dish and Category

**Unique Constraint**: Prevents duplicate associations

**Cascade Behavior**: Deletes when either dish or category is deleted

**Indexes**: Both foreign keys indexed for join performance

### Entity Relationship Diagram

```mermaid
erDiagram
    User ||--o{ Restaurant : owns
    User ||--o{ VerificationCode : has
    Restaurant ||--o{ Category : contains
    Restaurant ||--o{ Dish : contains
    Category ||--o{ DishCategory : includes
    Dish ||--o{ DishCategory : belongsTo

    User {
        String id PK
        String email UK
        String fullName
        String country
        DateTime createdAt
        DateTime updatedAt
    }

    VerificationCode {
        String id PK
        String userId FK
        String email
        String code
        DateTime expiresAt
        Boolean verified
        DateTime createdAt
    }

    Restaurant {
        String id PK
        String name
        String location
        String slug UK
        String userId FK
        DateTime createdAt
        DateTime updatedAt
    }

    Category {
        String id PK
        String name
        String restaurantId FK
        Int order
        DateTime createdAt
        DateTime updatedAt
    }

    Dish {
        String id PK
        String name
        String description
        String imageUrl
        Float price
        Int spiceLevel
        String restaurantId FK
        DateTime createdAt
        DateTime updatedAt
    }

    DishCategory {
        String id PK
        String dishId FK
        String categoryId FK
        DateTime createdAt
    }
```

### Relationships Explained

**1:N Relationships**:
- User → Restaurant: One user can own multiple restaurants
- User → VerificationCode: One user can have multiple verification attempts
- Restaurant → Category: One restaurant has multiple categories
- Category → DishCategory: One category can contain multiple dishes
- Dish → DishCategory: One dish can belong to multiple categories

**N:M Relationship**:
- Category ↔ Dish: Implemented via DishCategory junction table
  - A dish can be in multiple categories (e.g., "Pasta Primavera" in both "Pasta" and "Vegetarian")
  - A category can contain multiple dishes

**Cascade Deletes**:
- Deleting a User → Deletes all their restaurants and verification codes
- Deleting a Restaurant → Deletes all categories and dishes (via restaurantId)
- Deleting a Category → Deletes all DishCategory associations
- Deleting a Dish → Deletes all DishCategory associations

**Orphan Prevention**: The schema prevents orphaned records through foreign key constraints and cascading deletes.

---

## 8. Supabase Integration

### Overview

Supabase is used exclusively for image storage and CDN delivery. The database is PostgreSQL via Prisma, not Supabase's database.

### Storage Bucket Configuration

**Bucket Name**: `dish-images`

**Settings**:
- Public bucket (all files publicly accessible)
- No RLS (Row Level Security) policies needed for public access
- Files named with random ID + timestamp for uniqueness

### Client-Side Integration

**File**: `src/lib/supabaseClient.ts`

```typescript
export const supabase = supabaseUrl && anonKey 
  ? createClient(supabaseUrl, anonKey)
  : null;
```

**Purpose**: Initially considered for client-side uploads, but not used in production code

**Current Usage**: None (server-side upload preferred for better security)

### Server-Side Integration

**File**: `src/lib/supabaseServer.ts`

```typescript
export const supabaseAdmin = supabaseUrl && serviceKey
  ? createClient(supabaseUrl, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })
  : null;
```

**Configuration**:
- Uses `SUPABASE_SERVICE_ROLE_KEY` for admin access
- Auth features disabled (not needed for storage)
- No session persistence (server-side only)

**Functions**:

1. **Upload** (`src/app/api/upload/route.ts`):
```typescript
await supabaseAdmin.storage
  .from(BUCKET_NAME)
  .upload(filePath, buffer, {
    contentType: file.type,
    cacheControl: "3600",
    upsert: false,
  });
```

2. **Get Public URL**:
```typescript
const { data: { publicUrl } } = supabaseAdmin.storage
  .from(BUCKET_NAME)
  .getPublicUrl(filePath);
```

3. **Delete** (`src/lib/supabaseServer.ts`):
```typescript
await supabaseAdmin.storage
  .from(BUCKET_NAME)
  .remove([filePath]);
```

### Upload Logic

**File**: `src/app/api/upload/route.ts`

**Flow**:
1. Receive FormData from client
2. Extract file and validate
3. Generate unique filename: `random-timestamp.ext`
4. Convert file to Buffer
5. Upload to Supabase with content type
6. Retrieve public URL
7. Return URL to client

**Validation**:
- Max file size: 5MB
- Allowed types: JPEG, JPG, PNG, WebP
- File extension preserved

**Filename Strategy**:
```typescript
const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
```
Combines randomness and timestamp for collision resistance.

### Security Considerations

**✅ Good Practices**:
- Service role key only used on server
- Environment variable validation via `@t3-oss/env-nextjs`
- File validation on both client and server
- Max file size enforcement

**⚠️ Potential Issues**:

1. **No Authentication on Upload Endpoint**: 
   - `/api/upload` accepts uploads from anyone
   - **Recommendation**: Add JWT validation to upload endpoint
   - **Impact**: Malicious users could upload arbitrary images

2. **No File Deletion on Dish Delete**:
   - When a dish is deleted, image remains in Supabase
   - **Recommendation**: Add image deletion to `dishes.delete` mutation
   - **Impact**: Storage bloat over time

3. **Service Role Key Exposure Risk**:
   - Key in `.env` file (not in git, but risky in deployment)
   - **Recommendation**: Use secret management service (Vercel Secrets, AWS Secrets Manager)
   - **Impact**: If leaked, full access to Supabase storage

4. **No Image Upload Confirmation in UI**:
   - User might save dish before upload completes
   - **Current Mitigation**: Separate "Upload Image" button step
   - **Recommendation**: Disable dish save until upload completes

### Image Delivery

**CDN**: Supabase provides automatic CDN distribution

**Next.js Image Optimization**: Configured in `next.config.js`:
```javascript
images: {
  remotePatterns: [
    { protocol: "https", hostname: "*.supabase.co" },
    { protocol: "https", hostname: "*.supabase.in" },
  ],
}
```

**Benefits**:
- Automatic image optimization by Next.js
- Responsive image loading
- Modern format conversion (WebP, AVIF)

### Supabase Configuration Required

**Environment Variables**:
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

**Optional**: Set `SUPABASE_SERVICE_ROLE_KEY` to enable uploads. If not set, app gracefully degrades (upload returns 503).

---

## 9. Client Architecture (Next.js App Router)

### Page Structure

**Route Mapping**:

| Route | File | Description | Auth Required |
|-------|------|-------------|---------------|
| `/` | `src/app/page.tsx` | Restaurant dashboard | Yes |
| `/auth` | `src/app/auth/page.tsx` | Login/register page | No |
| `/menu/[slug]` | `src/app/menu/[slug]/page.tsx` | Public menu viewer | No |
| `/r/[restaurantId]/menu` | `src/app/r/[restaurantId]/menu/page.tsx` | Menu management | Yes |

### Routing Logic

**Dynamic Routes**:
- `[slug]`: Restaurant slug for public access
- `[restaurantId]`: Restaurant ID for authenticated management

**Client-Side Auth Guard** (implemented in components):
```typescript
useEffect(() => {
  if (!isLoading && !token) {
    router.push("/auth");
  }
}, [isLoading, token, router]);
```

**Middleware** (`src/middleware.ts`): Currently minimal; all routes allowed. Client-side guards enforce auth.

### Important Components

#### Dashboard (`src/app/page.tsx`)

**Features**:
- Lists user's restaurants in card grid
- Create restaurant dialog with form validation
- Delete with confirmation
- Links to menu management and public menu

**State Management**:
- React Hook Form for create restaurant form
- tRPC mutations with optimistic updates via refetch
- Dialog open/close state

**UI Patterns**:
- Responsive grid (1 col mobile, 2 tablet, 3 desktop)
- Empty state when no restaurants
- Loading states during data fetch and mutations

#### Auth Page (`src/app/auth/page.tsx`)

**Features**:
- Two-step authentication flow (email → code)
- New user checkbox reveals fullName and country fields
- Auto-formats code input (numbers only, max 6)
- Error display

**State Management**:
- Local state for form fields and step tracking
- tRPC mutations for requestCode and verifyCode
- Auth context for storing token

**Flow Control**:
```typescript
const [step, setStep] = useState<"email" | "code">("email");
```

#### Public Menu (`src/app/menu/[slug]/page.tsx`)

**Features**:
- Sticky header with restaurant info
- Sticky category label showing current section
- Floating navigation button (bottom-right)
- Smooth scroll to categories
- QR code modal
- Responsive dish cards

**State Management**:
- `activeCategory` tracked via scroll listener
- `categoryRefs` for scroll position calculations
- `qrCodeUrl` generated once on mount
- Dialog state for QR modal

**Performance Optimizations**:
- `useMemo` for filtering categories with dishes
- Scroll event debouncing (implicit via state updates)
- QR code generation cached in state

**Scroll Tracking**:
```typescript
useEffect(() => {
  const handleScroll = () => {
    const scrollPosition = window.scrollY + 150;
    for (const category of categoriesWithDishes) {
      const element = categoryRefs.current[category.id];
      if (element) {
        const { offsetTop, offsetHeight } = element;
        if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
          setActiveCategory(category.id);
          break;
        }
      }
    }
  };
  window.addEventListener("scroll", handleScroll);
  return () => window.removeEventListener("scroll", handleScroll);
}, [categoriesWithDishes]);
```

#### Menu Management (`src/app/r/[restaurantId]/menu/page.tsx`)

**Features**:
- Split layout: categories on left, dishes on right
- Create/delete categories
- Create/edit/delete dishes
- Multi-category selection with badge UI
- Image upload integration
- Spice level dropdown
- Edit mode pre-fills form

**State Management**:
- Multiple local state variables for forms
- `editingDish` state for edit mode
- Dialog open/close states
- tRPC queries with refetch on mutations

**Complex Logic**:
- Category toggle: `toggleCategory()` adds/removes from selected array
- Edit dish: Pre-fills all form fields including category selection
- Image replacement: Sends old image URL for deletion

### State Management & Mutations

**Global State**:
- Auth context (`src/lib/auth.tsx`): User, token, localStorage sync
- React Query cache: Automatic via tRPC

**Local State**:
- Form fields: React Hook Form or useState
- UI state: Dialog open/close, loading states

**Mutation Patterns**:

```typescript
const createMutation = api.restaurants.create.useMutation({
  onSuccess: () => {
    setIsOpen(false);
    form.reset();
    void refetch(); // Refresh data
  },
  onError: (err) => {
    form.setError("root", { message: err.message });
  },
});
```

**Optimistic Updates**: Not implemented (uses refetch instead)

**Loading States**: Shown via `isPending` from mutations

### UI Behavior

**Sticky Headers** (`src/app/menu/[slug]/page.tsx`):

1. **Main Header**: 
```typescript
<header className="sticky top-0 z-40 border-b bg-white shadow-sm">
```

2. **Category Label**:
```typescript
<div className="sticky top-[73px] z-30 border-b bg-white/95 backdrop-blur-sm">
```
Positioned below main header (73px = header height).

**Floating Menu Button**:
```typescript
<Button className="fixed bottom-4 right-4 z-50 h-14 w-14 rounded-full shadow-lg">
```
Uses `fixed` positioning for viewport-relative placement.

**Smooth Scroll**:
```typescript
window.scrollTo({
  top: elementPosition - offset,
  behavior: "smooth",
});
```

**Responsive Design**:
- Tailwind breakpoints: `md:` (768px), `lg:` (1024px)
- Mobile-first approach (base styles for mobile)
- Grid layouts adapt: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`

---

## 10. Deployment Architecture

### Prisma Client Singleton

**File**: `src/server/db.ts`

**Purpose**: Prevent connection pool exhaustion during development hot reload

**Implementation**:
```typescript
const createPrismaClient = () =>
  new PrismaClient({
    log: env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

export const prisma = global.prisma ?? createPrismaClient();

if (env.NODE_ENV !== "production") {
  global.prisma = prisma;
}
```

**Explanation**:
- In development, stores Prisma client in `global` object
- Prevents creating new client on every hot reload
- In production, creates fresh client (no global caching needed)

**Why This Matters**:
- PostgreSQL has connection limits (default 100)
- Each Prisma client creates connection pool (default 10 connections)
- Without singleton: 10+ hot reloads = 100+ connections = database crashes

### Environment Variable Handling

**File**: `src/env.js`

**Library**: `@t3-oss/env-nextjs`

**Features**:
- Type-safe environment variable access
- Runtime validation with Zod
- Separate server/client variable definitions
- Build-time validation (fails build if vars missing)

**Structure**:
```typescript
export const env = createEnv({
  server: {
    DATABASE_URL: z.string().url(),
    JWT_SECRET: z.string().min(32),
    SMTP_HOST: z.string(),
    // ... more server vars
  },
  client: {
    NEXT_PUBLIC_APP_URL: z.string().url(),
    NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),
    // ... more client vars
  },
  runtimeEnv: {
    DATABASE_URL: process.env.DATABASE_URL,
    // ... mapping each var
  },
});
```

**Security**:
- Server vars never exposed to client
- Client vars must have `NEXT_PUBLIC_` prefix
- Validation prevents typos and missing vars

**Usage**:
```typescript
import { env } from "~/env";
const url = env.DATABASE_URL; // Type-safe, validated
```

### Vercel-Specific Optimizations

**Edge Runtime**: Not used (tRPC requires Node.js runtime for Prisma)

**API Routes**:
```typescript
export const runtime = "nodejs"; // src/app/api/upload/route.ts
export const dynamic = "force-dynamic"; // Disable static optimization
```

**Prisma in Serverless**:
- Prisma generates platform-specific binaries
- `postinstall` script runs `prisma generate` after npm install
- Binary selection automatic based on deployment platform

**Environment Detection**:
```typescript
if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
```
Automatically uses Vercel URL in deployments.

**Database Connection**:
- Use connection pooler (e.g., Supabase Pooler, PgBouncer) for production
- Prevents connection exhaustion in serverless environment

### Build Process

**Commands**:
```json
{
  "scripts": {
    "build": "next build",
    "postinstall": "prisma generate"
  }
}
```

**Build Steps**:
1. `npm install` → Installs dependencies
2. `postinstall` hook → Generates Prisma client
3. `next build` → Builds Next.js app
4. Environment validation runs during build

**Build Output**:
- `.next/` directory with optimized bundles
- `generated/prisma/` with Prisma client
- Static assets for client-side code

### Deployment Checklist

**Required Environment Variables** (Vercel Dashboard):
```
DATABASE_URL
JWT_SECRET
SMTP_HOST
SMTP_PORT
SMTP_USER
SMTP_PASS
SMTP_FROM
NEXT_PUBLIC_APP_URL
SUPABASE_SERVICE_ROLE_KEY (optional)
NEXT_PUBLIC_SUPABASE_URL (optional)
NEXT_PUBLIC_SUPABASE_ANON_KEY (optional)
```

**Database Setup**:
- Create PostgreSQL database (Vercel Postgres, Supabase, Railway, Neon)
- Run migrations: `npx prisma migrate deploy` (or `db:push` for development schema)
- Connection pooling recommended for production

**Supabase Setup** (if using images):
- Create project
- Create `dish-images` bucket (public)
- Copy URL and keys to environment variables

---

## 11. Security Considerations

### Authentication & Authorization

**✅ Implemented Security**:

1. **JWT Token Expiry**: Tokens expire after 30 days
2. **OTP Expiration**: Verification codes expire after 10 minutes
3. **One-Time Code Use**: Codes marked as `verified` to prevent reuse
4. **Password-Free**: No password storage eliminates password-related vulnerabilities

**⚠️ Security Issues**:

1. **No Token Refresh**: Tokens expire after 30 days; user must re-authenticate
   - **Impact**: Session management inconvenience
   - **Recommendation**: Implement refresh token mechanism

2. **localStorage Token Storage**: Vulnerable to XSS attacks
   - **Impact**: If XSS vulnerability exists, token can be stolen
   - **Recommendation**: Use httpOnly cookies for token storage
   - **Code Location**: `src/lib/auth.tsx`

3. **No Rate Limiting on OTP Requests**: 
   - **Impact**: Attacker could spam OTP emails
   - **Recommendation**: Add rate limiting middleware (e.g., upstash/ratelimit)
   - **Code Location**: `src/server/api/routers/auth.ts` - `requestCode`

4. **Client-Side Only Auth Guards**:
   - **Impact**: API routes unprotected; someone could call tRPC directly
   - **Current Mitigation**: tRPC `protectedProcedure` validates JWT
   - **Note**: Actually secure at API level; client-side guard is UX only

### Environment Variable Risks

**✅ Good Practices**:
- Validation with `@t3-oss/env-nextjs`
- Server/client separation enforced
- TypeScript types generated

**⚠️ Potential Issues**:

1. **Service Role Key in Environment**:
   - **Issue**: If `.env` file committed or deployment misconfigured, key leaks
   - **Recommendation**: Use secret management service
   - **Code Location**: `src/lib/supabaseServer.ts`

2. **JWT Secret Length**: Required minimum 32 characters (good), but no strength validation
   - **Recommendation**: Document need for cryptographically random secret

### Route Protection

**Current Implementation**:

1. **Public Routes**: `/auth`, `/menu/[slug]`, `/api/upload`
2. **Protected Routes**: All others (client-side redirect to `/auth`)
3. **tRPC Protection**: `protectedProcedure` validates JWT

**⚠️ Issues**:

1. **Middleware Does Nothing**:
   - **Code**: `src/middleware.ts` just calls `NextResponse.next()`
   - **Impact**: No server-side route protection
   - **Mitigation**: tRPC procedures enforce auth, so API is actually secure
   - **Recommendation**: Either use middleware for auth or remove file

2. **Upload Endpoint Unprotected**:
   - **Code**: `src/app/api/upload/route.ts`
   - **Impact**: Anyone can upload images (storage cost, abuse)
   - **Recommendation**: Add JWT validation to upload route

### Server-Only Data Validation

**✅ Good Practices**:

1. **Zod Schema Validation**: All tRPC inputs validated
2. **Ownership Verification**: All mutations check user owns resource
3. **Double Validation**: Client validates, server re-validates

**Example** (restaurant ownership check):
```typescript
if (restaurant.userId !== ctx.user.userId) {
  throw new TRPCError({ code: "FORBIDDEN" });
}
```

**Coverage**: All `protected` procedures verify ownership before operations.

### Supabase Key Security

**⚠️ Issues**:

1. **Anon Key Exposed** (by design):
   - **Reason**: `NEXT_PUBLIC_` prefix exposes to client
   - **Impact**: Limited; anon key has restricted permissions
   - **Current Usage**: Actually not used in client (server uses service key)

2. **Service Key in Server Code**:
   - **Status**: Properly isolated to server
   - **Recommendation**: Ensure `.env` not committed (should have `.gitignore` entry)

3. **No RLS (Row Level Security)**:
   - **Status**: Not applicable (using Supabase storage only, not database)
   - **Storage**: Bucket is public (intended for dish images)

### Input Sanitization

**⚠️ Missing**:

1. **No XSS Protection on Descriptions**:
   - **Location**: Dish descriptions, restaurant names rendered directly
   - **Current Mitigation**: React escapes by default
   - **Recommendation**: Add explicit sanitization for extra safety (e.g., DOMPurify)

2. **No SQL Injection Protection Needed**:
   - **Reason**: Prisma uses parameterized queries (safe by default)

### Recommendations Summary

**High Priority**:
1. Add JWT validation to `/api/upload` endpoint
2. Implement rate limiting on OTP requests
3. Consider httpOnly cookie for token storage (requires server-side session)

**Medium Priority**:
4. Add refresh token mechanism
5. Implement image deletion when dish deleted
6. Add explicit XSS sanitization for user-generated content

**Low Priority**:
7. Remove unused middleware or implement actual route guards
8. Add stronger JWT secret generation documentation

---

## 12. Performance Considerations

### Query Optimization

**✅ Implemented Optimizations**:

1. **Database Indexes**:
   - `User.email` indexed (authentication lookups)
   - `Restaurant.slug` indexed (public menu access)
   - `Restaurant.userId` indexed (user's restaurant list)
   - `Category.restaurantId` indexed (category queries)
   - `Dish.restaurantId` indexed (dish queries)
   - `DishCategory` compound indexes on both FKs

2. **Selective Field Loading**:
   - Not implemented; Prisma fetches all fields by default
   - **Recommendation**: Use `select` for large tables

3. **Relation Loading Strategy**:
   - `include` used for eager loading related data
   - Example: `getBySlug` loads categories → dishes in one query
   - Prevents N+1 query problem

**⚠️ Missing Optimizations**:

1. **No Pagination**:
   - **Impact**: Large restaurants could have slow dish list queries
   - **Recommendation**: Add cursor-based pagination to `dishes.getByRestaurant`
   - **Code**: `src/server/api/routers/dishes.ts`

2. **No Query Result Caching**:
   - **Impact**: Same queries repeated on page reload
   - **Current State**: React Query provides client-side cache
   - **Recommendation**: Add Redis for server-side caching of public menus

3. **Count Queries**:
   - Category list includes `_count.dishes` (extra query)
   - **Impact**: Minimal (single join query)

### Client Rendering Optimization

**✅ Implemented**:

1. **Code Splitting**: Next.js automatic code splitting per route

2. **Image Optimization**: 
   - Next.js Image component used
   - Remote pattern allowlist configured
   - Responsive image sizes: `sizes="96px"` for thumbnails

3. **useMemo**: Used in menu page for filtering categories with dishes

**⚠️ Missing Optimizations**:

1. **No useCallback**: Scroll handlers could be memoized
   - **Impact**: Minor; scroll events already throttled by React

2. **No Virtual Scrolling**: Long menus render all dishes
   - **Impact**: Performance degrades with 100+ dishes
   - **Recommendation**: Use `react-window` for virtualization

3. **No Loading Skeletons**: Shows "Loading..." text
   - **Impact**: Poor perceived performance
   - **Recommendation**: Add skeleton components

4. **No Debouncing on Form Inputs**: Real-time validation on every keystroke
   - **Impact**: Excessive re-renders
   - **Recommendation**: Debounce form validation

### Static vs Dynamic Pages

**Current Rendering**:

| Page | Rendering | Reason |
|------|-----------|--------|
| `/` | Dynamic (CSR) | Auth-protected, user-specific data |
| `/auth` | Dynamic (CSR) | Form interactions |
| `/menu/[slug]` | Dynamic (CSR) | Client-side QR generation, scroll tracking |
| `/r/[restaurantId]/menu` | Dynamic (CSR) | CRUD operations |

**⚠️ Missed Opportunities**:

1. **Public Menu Could Be SSG/ISR**:
   - **Current**: Client-side rendered
   - **Recommendation**: Use `generateStaticParams` + ISR (Incremental Static Regeneration)
   - **Benefits**: Faster initial load, SEO-friendly
   - **Code Change**: Convert `/menu/[slug]/page.tsx` to async server component
   ```typescript
   export async function generateStaticParams() {
     const restaurants = await db.restaurant.findMany();
     return restaurants.map((r) => ({ slug: r.slug }));
   }
   ```

2. **No Server Components**: All pages are client components
   - **Impact**: Larger JavaScript bundle
   - **Recommendation**: Use Server Components for static sections

### Image Delivery Improvements

**Current State**:
- Supabase CDN for storage
- Next.js Image optimization
- No lazy loading configured

**Recommendations**:

1. **Lazy Loading**: Already implemented by Next.js Image component (default behavior)

2. **Responsive Images**: Add multiple `sizes` based on viewport
   ```typescript
   <Image
     sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
   />
   ```

3. **Image Compression**: Enforce max dimensions on upload
   - Current: No dimension limits
   - Recommendation: Resize images server-side before Supabase upload

4. **WebP/AVIF**: Next.js converts automatically (already optimized)

5. **Blur Placeholder**: Add blur data URLs for better perceived performance
   ```typescript
   <Image placeholder="blur" blurDataURL="..." />
   ```

### Bundle Size

**Current State**:
- No bundle analysis performed
- Potential large dependencies: qrcode, nodemailer (server-only ✅)

**Recommendations**:

1. **Analyze Bundle**: Run `npm run build` and check output size
2. **Code Splitting**: Already handled by Next.js
3. **Tree Shaking**: Ensure `"sideEffects": false` in package.json
4. **Dynamic Imports**: Import QRCode only when modal opens
   ```typescript
   const QRCode = await import('qrcode');
   ```

---

## 13. Missing Features / Suggested Improvements

### Based on Code Analysis

#### Critical Missing Features

1. **Password Reset Flow**:
   - **Status**: Not applicable (passwordless system)
   - **Alternative Needed**: Account recovery if email lost access
   - **Suggestion**: Add backup email or admin support contact

2. **Image Deletion on Dish Delete**:
   - **Current**: Images remain in Supabase when dish deleted
   - **Impact**: Storage costs increase over time
   - **Fix Location**: `src/server/api/routers/dishes.ts` - add to `delete` mutation

3. **Upload Endpoint Authentication**:
   - **Current**: Anyone can upload images
   - **Impact**: Security risk, storage abuse
   - **Fix Location**: `src/app/api/upload/route.ts`

4. **Rate Limiting**:
   - **Missing**: No limits on OTP requests, API calls
   - **Impact**: Abuse potential, DDoS vulnerability
   - **Suggestion**: Add Upstash Rate Limit or similar

#### Feature Enhancements

1. **Search Functionality**:
   - **Current**: No search on public menu
   - **Use Case**: Large menus need dish search
   - **Implementation**: Client-side filter or Prisma full-text search

2. **Multi-Language Support**:
   - **Current**: English only
   - **Use Case**: International restaurants
   - **Implementation**: Add `locale` field to dishes/categories, use i18n library

3. **Dish Availability Toggle**:
   - **Current**: Must delete dish to hide
   - **Use Case**: Temporary out-of-stock items
   - **Implementation**: Add `available` boolean to Dish model

4. **Category Icons**:
   - **Current**: Text-only categories
   - **Enhancement**: Add emoji or icon field to Category
   - **UI Impact**: More visual navigation

5. **Price Formatting**:
   - **Current**: Hardcoded USD with `.toFixed(2)`
   - **Enhancement**: Add currency field to Restaurant
   - **Implementation**: Use Intl.NumberFormat for localization

6. **Dish Sorting**:
   - **Current**: Dishes shown in creation order
   - **Enhancement**: Add `order` field to Dish (like Category)
   - **Use Case**: Custom menu ordering

7. **Analytics**:
   - **Missing**: No view tracking on public menus
   - **Use Case**: Restaurant owners want to know popular dishes
   - **Implementation**: Add view count field, track clicks

8. **Print Menu**:
   - **Missing**: No print-friendly version
   - **Use Case**: Physical backup menus
   - **Implementation**: CSS print media query

#### UX Improvements

1. **Loading Skeletons**:
   - **Current**: Generic "Loading..." text
   - **Enhancement**: Skeleton components for better perceived performance
   - **Library**: shadcn/ui skeleton component

2. **Optimistic Updates**:
   - **Current**: Mutations use refetch (network round-trip)
   - **Enhancement**: React Query optimistic updates
   - **Benefit**: Instant UI feedback

3. **Undo Delete**:
   - **Current**: Confirmation dialogs, but no undo
   - **Enhancement**: Toast with undo button (5-second window)
   - **Implementation**: Soft delete with `deletedAt` field

4. **Drag-and-Drop Ordering**:
   - **Current**: No UI for category reordering (API exists)
   - **Enhancement**: Drag-and-drop with dnd-kit
   - **API**: Already has `categories.reorder` mutation

5. **Bulk Operations**:
   - **Missing**: No multi-select for dishes
   - **Use Case**: Delete multiple dishes, bulk category assignment
   - **Implementation**: Checkbox selection + bulk action bar

6. **Image Cropping**:
   - **Current**: Upload as-is
   - **Enhancement**: Client-side crop tool
   - **Library**: react-image-crop

#### Business Features

1. **Restaurant Hours**:
   - **Missing**: No field for operating hours
   - **Use Case**: Display on public menu
   - **Implementation**: Add JSON field to Restaurant

2. **Contact Information**:
   - **Missing**: No phone, email, website fields
   - **Use Case**: Customer inquiries
   - **Implementation**: Add to Restaurant model

3. **Social Media Links**:
   - **Missing**: No social media integration
   - **Implementation**: Add social links array to Restaurant

4. **Table Reservation Integration**:
   - **Advanced**: Link to OpenTable, Resy, etc.
   - **Implementation**: Add reservation URL field

5. **Allergen Information**:
   - **Missing**: No allergen tags on dishes
   - **Use Case**: Customer safety
   - **Implementation**: Add allergen array to Dish

6. **Dietary Restrictions**:
   - **Missing**: No vegan/vegetarian/gluten-free tags
   - **Enhancement**: Add dietary tags to Dish
   - **UI**: Filter buttons on public menu

7. **Special Offers**:
   - **Missing**: No discount or special pricing
   - **Use Case**: Happy hour, promotions
   - **Implementation**: Add `specialPrice` and `specialPriceLabel` to Dish

#### Technical Improvements

1. **API Versioning**:
   - **Current**: No versioning strategy
   - **Future-Proofing**: Add version to tRPC router paths
   - **Example**: `/api/trpc/v1`

2. **Error Logging**:
   - **Current**: Console.error only
   - **Enhancement**: Sentry, LogRocket for production errors
   - **Benefit**: Proactive bug detection

3. **Performance Monitoring**:
   - **Missing**: No APM (Application Performance Monitoring)
   - **Recommendation**: Vercel Analytics, New Relic
   - **Metrics**: API response times, client render times

4. **Testing**:
   - **Missing**: No tests (unit, integration, E2E)
   - **Recommendation**: Vitest for unit, Playwright for E2E
   - **Priority**: Test auth flows, CRUD operations

5. **Database Backups**:
   - **Current**: Depends on hosting provider
   - **Recommendation**: Automated backup script
   - **Tooling**: pg_dump, Supabase built-in backups

6. **CI/CD Pipeline**:
   - **Current**: Manual deployment (or Vercel auto-deploy)
   - **Enhancement**: GitHub Actions for tests, linting
   - **Checks**: TypeScript, ESLint, tests before merge

7. **Environment-Specific Configs**:
   - **Current**: Single .env file pattern
   - **Enhancement**: .env.development, .env.production
   - **Benefit**: Different SMTP for dev/prod

### Prioritization Matrix

**High Impact, Low Effort**:
- Image deletion on dish delete
- Upload endpoint authentication
- Dish availability toggle
- Loading skeletons

**High Impact, High Effort**:
- Search functionality
- Multi-language support
- Analytics system
- Testing suite

**Low Impact, Low Effort**:
- Category icons
- Social media links
- Print menu CSS

**Low Impact, High Effort**:
- Table reservation integration
- Advanced allergen system

---

## Document Metadata

**Document Version**: 1.0  
**Generated Date**: December 11, 2025  
**Codebase Version**: Based on package.json v0.1.0  
**Project**: Digital Menu Management System  
**Tech Stack**: T3 Stack (Next.js 15 + tRPC + Prisma + TypeScript)

---

## Conclusion

This Digital Menu Management System is a well-architected, production-ready application built with modern best practices. The use of the T3 Stack provides excellent developer experience with end-to-end type safety, while the passwordless authentication and responsive public menu deliver a smooth user experience.

Key strengths include comprehensive tRPC API layer, proper database schema design with relations and constraints, and a mobile-first UI with smart navigation features. The codebase demonstrates good separation of concerns, with clear boundaries between client and server code.

Areas for improvement focus primarily on security enhancements (upload authentication, rate limiting), performance optimizations (pagination, server components), and missing convenience features (search, analytics, soft deletes).

The architecture is scalable and maintainable, ready for feature expansion while maintaining code quality and type safety throughout the stack.

