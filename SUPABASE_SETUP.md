# Supabase Storage Setup Guide

This guide will help you set up Supabase Storage for dish image uploads in the Digital Menu System.

## Step 1: Create a Supabase Project

1. Go to https://supabase.com
2. Click "Start your project"
3. Sign up or log in
4. Click "New Project"
5. Fill in:
   - Name: `digital-menu` (or your preferred name)
   - Database Password: (generate a strong password)
   - Region: (select closest to your users)
6. Click "Create new project"
7. Wait for the project to be provisioned (~2 minutes)

## Step 2: Create Storage Bucket

1. In your Supabase project dashboard, click **Storage** in the sidebar
2. Click **Create a new bucket**
3. Enter bucket details:
   - **Name**: `dish-images`
   - **Public bucket**: ✅ Check this box (makes images publicly accessible)
   - **File size limit**: 5 MB (or your preference)
   - **Allowed MIME types**: Leave empty or add: `image/jpeg, image/png, image/webp`
4. Click **Create bucket**

## Step 3: Configure Bucket Policies

To ensure images are publicly accessible:

1. Go to **Storage** → **Policies**
2. Click on your `dish-images` bucket
3. Click **New Policy** → **For full customization**
4. Create a policy for SELECT (read):

**Policy Name**: `Public read access`

**Allowed operation**: SELECT

**Policy definition**:
```sql
bucket_id = 'dish-images'
```

5. Click **Review** then **Save policy**

Alternatively, you can use the "Public bucket" template which automatically sets up the right policies.

## Step 4: Get Your Supabase Credentials

1. Click **Settings** (gear icon) in the sidebar
2. Click **API** under Configuration
3. Copy the following values:

### Project URL
```
https://xxxxxxxxxxxxx.supabase.co
```

### API Keys

**anon public key** (starts with `eyJ...`):
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**service_role key** (starts with `eyJ...`):
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

⚠️ **Important**: The `service_role` key has admin privileges. NEVER expose it to the client or commit it to public repos!

## Step 5: Add to Environment Variables

Update your `.env` file:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL="https://xxxxxxxxxxxxx.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

Replace the values with your actual Supabase credentials.

## Step 6: Test the Setup

1. Start your development server:
```bash
npm run dev
```

2. Navigate to your restaurant's menu management page
3. Click "Add Dish"
4. Try uploading an image:
   - Click "Select Image"
   - Choose an image (JPEG, PNG, or WebP)
   - Click "Upload Image"
   - Wait for upload to complete
   - Fill in other dish details
   - Click "Create"

5. Check your Supabase Storage:
   - Go to **Storage** → **dish-images**
   - You should see your uploaded image

6. View the public menu:
   - The dish image should be displayed correctly

## Troubleshooting

### Upload fails with "Failed to upload image"

**Check:**
- Bucket name is exactly `dish-images`
- Bucket is set to public
- File size is under 5MB
- File type is JPEG, PNG, or WebP

### Images don't display on public menu

**Check:**
- Bucket policies allow public SELECT
- `NEXT_PUBLIC_SUPABASE_URL` is correct
- Image URLs in database start with your Supabase URL
- Next.js image configuration allows Supabase domains

### CORS errors

**Solution:**
Supabase automatically handles CORS for public buckets. If you still get errors:
1. Ensure bucket is public
2. Check that you're using the correct anon key
3. Try clearing browser cache

### Service role key error

**Check:**
- `SUPABASE_SERVICE_ROLE_KEY` is set in `.env`
- The key is the service_role key, not anon key
- No extra spaces or quotes in the key

## Security Notes

### Client-Side (anon key)
- ✅ Safe to expose in client code
- Used for public operations
- Respects row-level security policies

### Server-Side (service_role key)
- ⚠️ NEVER expose to client
- Only use in API routes or server components
- Bypasses row-level security
- Keep in `.env` file (never commit to git)

## Storage Limits

### Free Tier
- 1 GB storage
- 2 GB bandwidth per month
- 50 MB max file size

### Paid Plans
Check https://supabase.com/pricing for current limits

## Best Practices

1. **Image Optimization**
   - Compress images before upload
   - Use WebP format when possible
   - Resize images to reasonable dimensions

2. **File Naming**
   - Our system auto-generates unique filenames
   - Format: `random-timestamp.ext`
   - Prevents conflicts and collisions

3. **Cleanup**
   - Old images are deleted when dishes are updated
   - Handled automatically by `deleteDishImage()`

4. **Validation**
   - Max size: 5MB (configurable in code)
   - Allowed types: JPEG, PNG, WebP
   - Validated both client and server-side

## Advanced Configuration

### Custom Storage Region

By default, storage is in the same region as your database. To use a different region:

1. Create a new bucket
2. Select your preferred region
3. Update `BUCKET_NAME` in `src/lib/supabaseClient.ts`

### CDN Configuration

Supabase uses CloudFlare CDN automatically. For custom CDN:

1. Set up your CDN (CloudFlare, CloudFront, etc.)
2. Point it to your Supabase storage URL
3. Update image URLs in your database

### Signed URLs (Private Images)

If you want private images instead of public:

1. Don't make bucket public
2. Remove public SELECT policy
3. Use signed URLs in `supabaseClient.ts`:

```typescript
const { data, error } = await supabase.storage
  .from(BUCKET_NAME)
  .createSignedUrl(filePath, 3600); // 1 hour expiry
```

## Production Deployment

### Vercel

1. Add environment variables in Vercel dashboard:
   - Settings → Environment Variables
   - Add all `SUPABASE_*` variables
   - Add to all environments (Production, Preview, Development)

2. Redeploy your application

3. Test image upload in production

### Other Platforms

Same process - add environment variables in your platform's dashboard.

## Support

- Supabase Docs: https://supabase.com/docs/guides/storage
- Community: https://github.com/supabase/supabase/discussions
- Discord: https://discord.supabase.com

## Summary

You now have:
✅ Supabase project created
✅ Storage bucket configured
✅ Public access policies set
✅ Environment variables configured
✅ Image upload working
✅ Images displaying in app

Your Digital Menu System can now handle real image uploads! 🎉

