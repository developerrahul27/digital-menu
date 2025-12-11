# Digital Menu Management System

A production-ready Digital Menu Management System built with the T3 Stack. Restaurant owners can manage menus, categories, and dishes, while customers can view the digital menu via QR code or public link.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **API**: tRPC
- **Authentication**: Custom Email OTP (no passwords)
- **UI**: shadcn/ui + Tailwind CSS
- **Deployment**: Vercel-ready

## Features

### Authentication
- Email-based OTP verification (no passwords)
- 6-digit verification codes sent via email
- JWT session management
- User data: fullName, country, email

### Restaurant Management
- Create multiple restaurants per user
- Each restaurant has: name, location, unique slug
- Public menu accessible at `/menu/[slug]`

### Menu Management
- Create categories (Starters, Main Course, etc.)
- Create dishes with:
  - Name, description, price
  - Optional image URL
  - Optional spice level (0-5)
  - Multiple category assignments

### Public Digital Menu
- Clean, mobile-first responsive design
- **Sticky category header** - shows current category while scrolling
- **Floating menu button** - quick navigation to all categories
- **Smooth scroll** to categories
- **QR code generation** for easy sharing
- Copy link to clipboard functionality

## Getting Started

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- SMTP email service (Gmail, SendGrid, etc.)

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd digital-menu
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and fill in your values:
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Generate a secure random string (min 32 chars)
- `SMTP_*` - Email service configuration
- `NEXT_PUBLIC_APP_URL` - Your app URL

4. Set up the database:
```bash
npm run db:push
```

5. Start the development server:
```bash
npm run dev
```

Visit `http://localhost:3000`

Vercel: https://digital-menu-eight-mu.vercel.app/

## Project Structure

```
src/
├── app/                      # Next.js app directory
│   ├── auth/                # Login/register page
│   ├── menu/[slug]/         # Public menu page
│   ├── r/[restaurantId]/    # Restaurant management
│   │   └── menu/           # Admin menu builder
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Dashboard
├── components/             # shadcn/ui components
│   └── ui/
├── lib/                    # Utilities
│   ├── auth.tsx           # Auth context & hooks
│   └── utils.ts           # Helpers
├── server/
│   ├── api/
│   │   ├── routers/       # tRPC routers
│   │   │   ├── auth.ts
│   │   │   ├── restaurants.ts
│   │   │   ├── categories.ts
│   │   │   └── dishes.ts
│   │   ├── root.ts        # Main router
│   │   └── trpc.ts        # tRPC setup
│   ├── utils/             # Server utilities
│   │   ├── jwt.ts         # JWT signing/verification
│   │   ├── email.ts       # Email sending
│   │   └── otp.ts         # OTP generation
│   └── db.ts              # Prisma client
├── trpc/                  # tRPC client setup
└── styles/                # Global styles
```

## Database Schema

- **User** - fullName, email, country
- **VerificationCode** - OTP codes for login
- **Restaurant** - name, location, slug, userId
- **Category** - name, restaurantId, order
- **Dish** - name, description, price, imageUrl, spiceLevel
- **DishCategory** - many-to-many relation between Dish & Category

## API Endpoints (tRPC)

### Auth Router
- `auth.requestCode` - Request OTP code via email
- `auth.verifyCode` - Verify OTP and get JWT token
- `auth.me` - Get current user info

### Restaurants Router
- `restaurants.getAll` - List user's restaurants
- `restaurants.getById` - Get restaurant details
- `restaurants.getBySlug` - Get public restaurant data
- `restaurants.create` - Create new restaurant
- `restaurants.update` - Update restaurant
- `restaurants.delete` - Delete restaurant

### Categories Router
- `categories.getByRestaurant` - List categories
- `categories.create` - Create category
- `categories.update` - Update category
- `categories.delete` - Delete category
- `categories.reorder` - Reorder categories

### Dishes Router
- `dishes.getByRestaurant` - List dishes
- `dishes.getById` - Get dish details
- `dishes.create` - Create dish
- `dishes.update` - Update dish
- `dishes.delete` - Delete dish

## Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run typecheck    # Run TypeScript type checking
npm run db:push      # Push schema to database
npm run db:studio    # Open Prisma Studio
```

## Deployment

### Vercel Deployment

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

Live demo: https://digital-menu-eight-mu.vercel.app/

### Database Setup

For production, use a managed PostgreSQL service:
- Vercel Postgres
- Supabase
- Railway
- Neon

Update `DATABASE_URL` in your production environment.

### Email Service

For production email, consider:
- SendGrid
- AWS SES
- Mailgun
- Resend

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://...` |
| `JWT_SECRET` | Secret for JWT signing | `random-32-char-string` |
| `SMTP_HOST` | SMTP server hostname | `smtp.gmail.com` |
| `SMTP_PORT` | SMTP server port | `587` |
| `SMTP_USER` | SMTP username | `user@gmail.com` |
| `SMTP_PASS` | SMTP password | `app-password` |
| `SMTP_FROM` | From email address | `user@gmail.com` |
| `NEXT_PUBLIC_APP_URL` | Public app URL | `https://yourdomain.com` |

## License

MIT
