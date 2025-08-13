# Advocate AI Pro - Supabase Migration Guide

## Overview

This comprehensive guide will help you migrate your Advocate AI Pro application from the current Neon PostgreSQL setup to Supabase, providing you with enhanced database management, real-time features, authentication, and seamless deployment capabilities.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Supabase Project Setup](#supabase-project-setup)
3. [Database Migration](#database-migration)
4. [Environment Configuration](#environment-configuration)
5. [Code Updates](#code-updates)
6. [Authentication Migration](#authentication-migration)
7. [Real-time Features](#real-time-features)
8. [Deployment](#deployment)
9. [Testing and Validation](#testing-and-validation)
10. [Production Deployment](#production-deployment)
11. [Troubleshooting](#troubleshooting)

---

## Prerequisites

Before starting the migration, ensure you have:

- ✅ Node.js 18+ installed
- ✅ Git repository access
- ✅ Admin access to current Neon database
- ✅ Supabase account (free tier available)
- ✅ Basic understanding of PostgreSQL
- ✅ Environment access to production secrets

## Supabase Project Setup

### Step 1: Create Supabase Project

1. Go to [Supabase Dashboard](https://supabase.com/dashboard/projects)
2. Click "New Project"
3. Choose your organization
4. Fill in project details:
   - **Name**: `advocate-ai-pro`
   - **Database Password**: Generate a strong password (save it securely)
   - **Region**: Choose closest to your users
   - **Pricing Plan**: Start with Free (can upgrade later)

### Step 2: Get Connection Details

Once your project is ready:

1. Go to **Settings** → **Database**
2. Copy the **Connection string** (URI format):
   ```
   postgresql://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres
   ```
3. Note down:
   - **Project URL**: `https://[PROJECT_REF].supabase.co`
   - **Project API Keys** (anon/public and service_role)
   - **JWT Secret**

### Step 3: Configure Database Settings

1. In Supabase Dashboard, go to **Settings** → **Database**
2. Enable the following extensions (if not already enabled):
   - `uuid-ossp` (for UUID generation)
   - `pg_stat_statements` (for performance monitoring)
   - `pgcrypto` (for encryption functions)

---

## Database Migration

### Step 1: Export Current Schema

```bash
# Export your current Neon database schema
npm run db:generate

# This creates migration files in the drizzle folder
```

### Step 2: Update Drizzle Configuration

Update `drizzle.config.ts`:

```typescript
import type { Config } from "drizzle-kit";

export default {
  schema: "./shared/schema.ts",
  out: "./drizzle",
  driver: "pg",
  dbCredentials: {
    connectionString: process.env.DATABASE_URL!,
  },
  // Add Supabase-specific settings
  verbose: true,
  strict: true,
} satisfies Config;
```

### Step 3: Update Environment Variables

Create a new `.env` file with Supabase credentials:

```bash
# Supabase Configuration
DATABASE_URL="postgresql://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres"
SUPABASE_URL="https://[PROJECT_REF].supabase.co"
SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
SUPABASE_JWT_SECRET="your-jwt-secret-32-chars-long"

# Existing environment variables
OPENAI_API_KEY="your-openai-api-key"
JWT_SECRET="your-existing-jwt-secret"
NODE_ENV="development"
PORT="5000"
```

### Step 4: Run Database Migration

```bash
# Push schema to Supabase
npm run db:push

# Verify the migration
npm run db:studio
```

### Step 5: Migrate Existing Data (if any)

If you have existing data in Neon, export and import it:

```bash
# Export data from Neon (replace with your Neon connection string)
pg_dump "postgresql://user:pass@host:port/db" --data-only --inserts > data.sql

# Import to Supabase (replace with your Supabase connection string)
psql "postgresql://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres" < data.sql
```

---

## Code Updates

### Step 1: Update Database Connection

The current `server/db.ts` already uses the generic `DATABASE_URL`, so no changes needed. But for enhanced Supabase features, you can create a Supabase client:

Create `server/supabase.ts`:

```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})
```

### Step 2: Install Supabase Dependencies

```bash
npm install @supabase/supabase-js
```

### Step 3: Update Package.json Scripts

Add Supabase-specific scripts to `package.json`:

```json
{
  "scripts": {
    "db:push": "drizzle-kit push",
    "db:studio": "drizzle-kit studio",
    "db:generate": "drizzle-kit generate",
    "supabase:types": "npx supabase gen types typescript --project-id [PROJECT_REF] > types/supabase.ts",
    "supabase:reset": "npx supabase db reset",
    "supabase:seed": "tsx server/seeders/admin-seeder.ts"
  }
}
```

---

## Authentication Migration

### Step 1: Enable Supabase Auth (Optional)

If you want to use Supabase Auth instead of custom JWT:

1. In Supabase Dashboard, go to **Authentication** → **Settings**
2. Configure:
   - Site URL: `http://localhost:5000` (development)
   - Redirect URLs: Add your production URLs
   - Email templates (customize as needed)

### Step 2: Update Auth Service (Optional)

Create `server/auth/supabase-auth.ts`:

```typescript
import { supabase } from '../supabase'

export class SupabaseAuthService {
  async signUp(email: string, password: string, metadata: any) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: metadata
      }
    })
    
    if (error) throw error
    return data
  }

  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })
    
    if (error) throw error
    return data
  }

  async signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }

  async getCurrentUser() {
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error) throw error
    return user
  }
}
```

---

## Real-time Features

### Step 1: Enable Realtime

In Supabase Dashboard:

1. Go to **Database** → **Replication**
2. Enable realtime for relevant tables:
   - `cases` (for live case updates)
   - `notifications` (for real-time notifications)
   - `document_automations` (for processing status)

### Step 2: Implement Frontend Realtime

Create `client/src/hooks/use-realtime.ts`:

```typescript
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase-client'

export function useRealtimeSubscription(table: string, filter?: string) {
  const [data, setData] = useState<any[]>([])

  useEffect(() => {
    const subscription = supabase
      .channel(`public:${table}`)
      .on('postgres_changes', 
        { event: '*', schema: 'public', table }, 
        (payload) => {
          console.log('Realtime update:', payload)
          // Handle real-time updates
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [table, filter])

  return data
}
```

Create `client/src/lib/supabase-client.ts`:

```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

---

## Deployment

### Step 1: Environment Configuration

For production deployment, set these environment variables in your hosting platform:

```bash
# Production Supabase Configuration
DATABASE_URL="postgresql://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres"
SUPABASE_URL="https://[PROJECT_REF].supabase.co"
SUPABASE_ANON_KEY="your-production-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-production-service-role-key"
SUPABASE_JWT_SECRET="your-production-jwt-secret"

# Frontend Environment Variables (Vite)
VITE_SUPABASE_URL="https://[PROJECT_REF].supabase.co"
VITE_SUPABASE_ANON_KEY="your-production-anon-key"
```

### Step 2: Update Production URLs

In Supabase Dashboard:

1. Go to **Authentication** → **URL Configuration**
2. Update:
   - Site URL: `https://your-production-domain.com`
   - Redirect URLs: Add production URLs

### Step 3: Security Configuration

1. **Row Level Security (RLS)**:
   ```sql
   -- Enable RLS on sensitive tables
   ALTER TABLE users ENABLE ROW LEVEL SECURITY;
   ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
   ALTER TABLE cases ENABLE ROW LEVEL SECURITY;
   
   -- Create policies
   CREATE POLICY "Users can view own data" ON users
   FOR SELECT USING (auth.uid() = id::uuid);
   ```

2. **API Key Security**:
   - Use anon key for client-side operations
   - Use service role key only on server-side
   - Never expose service role key to frontend

---

## Testing and Validation

### Step 1: Local Testing

```bash
# Start development server
npm run dev

# Test database connection
npm run db:studio

# Run seeders
npm run supabase:seed

# Test authentication
curl -X POST http://localhost:5000/api/auth/admin-login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### Step 2: Feature Testing

Test the following features:

- ✅ Admin authentication
- ✅ Template management
- ✅ Document automation
- ✅ OCR processing
- ✅ Argument generation
- ✅ Case management
- ✅ Real-time updates (if implemented)

### Step 3: Performance Testing

Monitor:
- Database query performance
- Connection pooling
- Real-time subscription performance
- API response times

---

## Production Deployment

### Step 1: Deploy to Replit

1. Push your code to the Replit project
2. Set environment variables in Replit Secrets
3. Replit will automatically deploy with Supabase connection

### Step 2: Deploy to Vercel/Netlify (Alternative)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod

# Set environment variables
vercel env add DATABASE_URL
vercel env add SUPABASE_URL
# ... add all other environment variables
```

### Step 3: Deploy to Railway/Render (Alternative)

1. Connect your GitHub repository
2. Set environment variables in platform dashboard
3. Deploy automatically from main branch

---

## Troubleshooting

### Common Issues

**1. Connection String Issues**
```bash
# Verify connection string format
echo $DATABASE_URL

# Test direct connection
psql $DATABASE_URL -c "SELECT version();"
```

**2. Authentication Errors**
- Check JWT secrets match
- Verify API keys are correct
- Ensure user roles are properly set

**3. Migration Issues**
```bash
# Reset database if needed
npm run supabase:reset

# Regenerate and push schema
npm run db:generate
npm run db:push
```

**4. Real-time Not Working**
- Check if realtime is enabled for tables
- Verify network connectivity
- Check browser console for WebSocket errors

### Performance Optimization

1. **Connection Pooling**: Supabase automatically handles this
2. **Query Optimization**: Use `db:studio` to analyze slow queries
3. **Indexing**: Add indexes for frequently queried columns
4. **Caching**: Implement Redis caching for frequent queries

---

## Migration Checklist

- [ ] Created Supabase project
- [ ] Exported current schema
- [ ] Updated environment variables
- [ ] Migrated database schema
- [ ] Migrated existing data (if any)
- [ ] Updated connection strings
- [ ] Tested local development
- [ ] Configured authentication
- [ ] Set up real-time features (if needed)
- [ ] Tested all major features
- [ ] Configured production environment
- [ ] Deployed to production
- [ ] Verified production functionality
- [ ] Set up monitoring and alerts

---

## Support and Resources

### Documentation
- [Supabase Documentation](https://supabase.com/docs)
- [Drizzle ORM with Supabase](https://orm.drizzle.team/docs/get-started-postgresql#supabase)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

### Community
- [Supabase Discord](https://discord.supabase.com/)
- [Supabase GitHub](https://github.com/supabase/supabase)

### Professional Support
- Supabase Pro Plan includes email support
- Enterprise plans include dedicated support

---

## Cost Considerations

### Supabase Pricing (as of 2024)

**Free Tier:**
- 2 projects
- 500 MB database space
- 50,000 monthly active users
- 2GB bandwidth
- Unlimited API requests

**Pro Tier ($25/month):**
- Unlimited projects
- 8GB database space
- 100,000 monthly active users
- 250GB bandwidth
- 7-day log retention

**Enterprise:**
- Custom pricing based on usage
- Dedicated support
- Advanced security features
- SLA guarantees

### Migration Benefits

1. **Enhanced Scalability**: Auto-scaling database
2. **Real-time Features**: Built-in real-time subscriptions
3. **Better Monitoring**: Comprehensive dashboard and metrics
4. **Backup & Recovery**: Automated daily backups
5. **Security**: Row-level security, SSL, and compliance
6. **Global Distribution**: Edge locations worldwide
7. **Developer Experience**: Excellent tooling and documentation

---

This migration guide provides a complete pathway from your current Neon setup to Supabase. Follow the steps carefully, test thoroughly, and don't hesitate to reach out to Supabase support if you encounter any issues during the migration process.