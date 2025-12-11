# Quick Setup Guide

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Setup Environment Variables

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/digital_menu"

# Environment
NODE_ENV="development"

# JWT Secret (generate a random 32+ character string)
JWT_SECRET="your-super-secret-jwt-key-at-least-32-chars-long"

# SMTP Email Configuration
# For Gmail:
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"  # Use App Password, not regular password
SMTP_FROM="your-email@gmail.com"

# App URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### Getting Gmail App Password:
1. Go to Google Account settings
2. Enable 2-Step Verification
3. Go to "App passwords"
4. Generate a new app password for "Mail"
5. Use this password in `SMTP_PASS`

## Step 3: Setup Database

### Option A: Local PostgreSQL

```bash
# Install PostgreSQL (if not installed)
# Ubuntu/Debian
sudo apt install postgresql postgresql-contrib

# macOS
brew install postgresql

# Start PostgreSQL service
sudo service postgresql start  # Linux
brew services start postgresql # macOS

# Create database
createdb digital_menu

# Update DATABASE_URL in .env
DATABASE_URL="postgresql://postgres:password@localhost:5432/digital_menu"
```

### Option B: Cloud Database (Recommended for production)

Use any of these services:
- **Supabase** (Free tier: https://supabase.com)
- **Railway** (https://railway.app)
- **Neon** (https://neon.tech)
- **Vercel Postgres** (https://vercel.com/storage/postgres)

Copy the connection string to `DATABASE_URL` in `.env`

## Step 4: Push Database Schema

```bash
npm run db:push
```

This creates all tables based on the Prisma schema.

## Step 5: Start Development Server

```bash
npm run dev
```

Visit: http://localhost:3000

## Step 6: Test the Application

1. **Register/Login:**
   - Go to `/auth`
   - Enter your email
   - Check "I'm a new user"
   - Fill fullName and country
   - Check your email for the 6-digit code
   - Enter the code to login

2. **Create Restaurant:**
   - Click "Create Restaurant"
   - Enter name and location
   - Optionally customize slug

3. **Build Menu:**
   - Click "Manage Menu"
   - Create categories (e.g., Starters, Main Course, Desserts)
   - Add dishes with details

4. **View Public Menu:**
   - Click "View Menu"
   - Test the sticky header, floating button, and QR code

## Production Deployment (Vercel)

### 1. Prepare Repository

```bash
# Initialize git (if not already)
git init
git add .
git commit -m "Initial commit - Digital Menu System"

# Push to GitHub
gh repo create digital-menu --public --source=. --push
# OR manually create repo on GitHub and push
```

### 2. Deploy to Vercel

1. Go to https://vercel.com
2. Click "New Project"
3. Import your GitHub repository
4. Add environment variables (same as .env but use production values)
5. Deploy

### 3. Setup Production Database

Use Vercel Postgres or Supabase:

**Vercel Postgres:**
```bash
# In Vercel dashboard
Storage → Create Database → Postgres
# Copy connection string to DATABASE_URL
```

**Supabase:**
1. Create project at https://supabase.com
2. Go to Settings → Database
3. Copy connection string
4. Add to Vercel environment variables

### 4. Run Database Migration

After deployment, run in Vercel:
```bash
npm run db:push
```

Or use the Vercel CLI:
```bash
vercel env pull .env.local
npm run db:push
```

## Troubleshooting

### Email not sending?

1. Check SMTP credentials
2. For Gmail, use App Password, not regular password
3. Enable "Less secure app access" if needed
4. Check spam folder
5. Try a different email service (SendGrid, Mailgun)

### Database connection error?

1. Verify DATABASE_URL is correct
2. Check if PostgreSQL is running
3. Test connection: `psql $DATABASE_URL`
4. Ensure database exists

### TypeScript errors?

```bash
npm run typecheck
```

If errors persist, try:
```bash
rm -rf node_modules
rm -rf .next
npm install
```

### Build errors?

```bash
# Clear Next.js cache
rm -rf .next

# Regenerate Prisma client
npx prisma generate

# Try building again
npm run build
```

## Development Commands

```bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run start            # Start production server

# Database
npm run db:push          # Push schema to database
npm run db:studio        # Open Prisma Studio
npx prisma migrate dev   # Create migration

# Code Quality
npm run lint             # Run ESLint
npm run lint:fix         # Fix ESLint issues
npm run typecheck        # Check TypeScript types
npm run format:check     # Check formatting
npm run format:write     # Format code
```

## VS Code Recommended Extensions

- ESLint
- Prettier
- Prisma
- Tailwind CSS IntelliSense
- TypeScript

## Environment-Specific URLs

### Development
- App: http://localhost:3000
- API: http://localhost:3000/api/trpc

### Production (Vercel)
- App: https://your-project.vercel.app
- API: https://your-project.vercel.app/api/trpc

## Security Checklist for Production

- [ ] Use strong JWT_SECRET (32+ chars, random)
- [ ] Use environment-specific DATABASE_URL
- [ ] Use production email service (SendGrid, etc.)
- [ ] Enable HTTPS (automatic on Vercel)
- [ ] Set secure CORS policies
- [ ] Review and set rate limits
- [ ] Enable database backups
- [ ] Monitor error logs
- [ ] Set up domain and SSL

## Next Steps

1. Customize branding and colors in `tailwind.config.ts`
2. Add your logo to `public/`
3. Update metadata in `app/layout.tsx`
4. Configure custom domain in Vercel
5. Set up analytics (Vercel Analytics, Google Analytics)
6. Add error monitoring (Sentry)
7. Configure email templates
8. Add more features as needed

## Support

For issues or questions:
1. Check TypeScript errors: `npm run typecheck`
2. Check linter: `npm run lint`
3. Review logs in Vercel dashboard
4. Check Prisma documentation: https://www.prisma.io/docs
5. Check tRPC documentation: https://trpc.io/docs

## Success Criteria

✅ App runs locally without errors
✅ Can register and login with email
✅ Can create restaurants
✅ Can manage menu items
✅ Public menu displays correctly
✅ QR code works
✅ All TypeScript checks pass
✅ Build completes successfully
✅ Deployed to Vercel

Happy coding! 🚀

