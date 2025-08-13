# Advocate AI Pro - Complete Project Setup Guide

## Overview

Advocate AI Pro is a comprehensive AI-powered legal platform built with modern technologies. This guide will walk you through setting up the project, understanding its architecture, and running both frontend and backend components.

## Table of Contents

1. [Project Architecture](#project-architecture)
2. [Prerequisites](#prerequisites)
3. [Installation & Setup](#installation--setup)
4. [Database Configuration](#database-configuration)
5. [Environment Configuration](#environment-configuration)
6. [Running the Application](#running-the-application)
7. [OCR Technology Setup](#ocr-technology-setup)
8. [AI Services Configuration](#ai-services-configuration)
9. [Features Overview](#features-overview)
10. [Development Guidelines](#development-guidelines)
11. [Deployment](#deployment)
12. [Troubleshooting](#troubleshooting)

---

## Project Architecture

### Technology Stack

**Frontend:**
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **shadcn/ui** component library
- **Wouter** for routing
- **Zustand** for state management
- **TanStack React Query** for data fetching
- **Vite** for build tooling

**Backend:**
- **Node.js** with Express.js
- **TypeScript** with ESNext modules
- **Drizzle ORM** for database operations
- **PostgreSQL** (Neon/Supabase compatible)
- **JWT** for authentication
- **bcrypt** for password hashing

**AI & Services:**
- **OpenAI GPT-4o** for legal analysis
- **Multiple OCR providers** (Tesseract, Google Vision, AWS Textract, Azure)
- **Nodemailer** for email notifications
- **Real-time processing** capabilities

### Project Structure

```
advocate-ai-pro/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Route components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── lib/            # Utilities and configurations
│   │   └── types/          # TypeScript type definitions
│   └── index.html
├── server/                 # Backend Express application
│   ├── middleware/         # Custom middleware
│   ├── services/           # Business logic services
│   ├── seeders/            # Database seeders
│   ├── routes.ts           # API route definitions
│   ├── db.ts              # Database connection
│   └── index.ts           # Server entry point
├── shared/                 # Shared code between frontend and backend
│   └── schema.ts          # Database schema and types
├── drizzle/               # Database migrations
├── attached_assets/       # Static assets
└── configuration files
```

---

## Prerequisites

Before setting up the project, ensure you have:

### Required Software
- **Node.js 18+** ([Download](https://nodejs.org/))
- **npm** or **yarn** package manager
- **Git** for version control
- **PostgreSQL database** (Neon, Supabase, or local)

### Required Accounts & API Keys
- **OpenAI API Key** for AI features
- **Database Provider** (Neon or Supabase)
- **OCR Service Keys** (optional, for production OCR)

### Development Tools (Recommended)
- **VS Code** with TypeScript extension
- **PostgreSQL client** (pgAdmin, TablePlus, or Drizzle Studio)
- **Postman** or similar for API testing

---

## Installation & Setup

### Step 1: Clone the Repository

```bash
# Clone the project
git clone <repository-url>
cd advocate-ai-pro

# Install dependencies
npm install
```

### Step 2: Verify Installation

```bash
# Check Node.js version
node --version  # Should be 18+

# Check npm version
npm --version

# Verify TypeScript
npx tsc --version
```

---

## Database Configuration

### Option 1: Using Neon (Current Setup)

1. **Create Neon Account**: Go to [Neon Console](https://console.neon.tech/)
2. **Create Database**: Click "Create a database"
3. **Get Connection String**: Copy the connection string from the dashboard

### Option 2: Using Supabase (Recommended for Production)

Follow the [Supabase Migration Guide](./SUPABASE_MIGRATION_GUIDE.md) for detailed instructions.

### Option 3: Local PostgreSQL

```bash
# Install PostgreSQL (macOS)
brew install postgresql

# Start PostgreSQL
brew services start postgresql

# Create database
createdb advocate_ai_pro

# Connection string format
DATABASE_URL="postgresql://username:password@localhost:5432/advocate_ai_pro"
```

### Database Schema Setup

```bash
# Push schema to database
npm run db:push

# Open database studio (optional)
npm run db:studio
```

---

## Environment Configuration

### Step 1: Create Environment File

Copy the example environment file:

```bash
cp .env.example .env
```

### Step 2: Configure Environment Variables

Edit `.env` with your actual values:

```bash
# Database Configuration
DATABASE_URL="your-database-connection-string"
PGHOST="your-db-host"
PGUSER="your-db-user"
PGPASSWORD="your-db-password"
PGDATABASE="your-db-name"
PGPORT="5432"

# OpenAI Configuration
OPENAI_API_KEY="sk-your-openai-api-key"

# Application Configuration
JWT_SECRET="your-jwt-secret-32-characters-long"
NODE_ENV="development"
PORT="5000"

# OCR Service Configuration (Optional)
GOOGLE_APPLICATION_CREDENTIALS="path/to/google-credentials.json"
AWS_ACCESS_KEY_ID="your-aws-access-key"
AWS_SECRET_ACCESS_KEY="your-aws-secret-key"
AWS_REGION="us-east-1"
AZURE_FORM_RECOGNIZER_ENDPOINT="your-azure-endpoint"
AZURE_FORM_RECOGNIZER_KEY="your-azure-key"

# Email Configuration (Optional)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
```

### Step 3: Verify Configuration

```bash
# Test database connection
npm run db:studio

# This should open Drizzle Studio without errors
```

---

## Running the Application

### Development Mode

The project uses a single command to run both frontend and backend:

```bash
# Start the development server
npm run dev
```

This command:
- Starts the Express backend on port 5000
- Starts the Vite frontend development server
- Enables hot module replacement
- Runs database seeders automatically
- Creates default admin user

### Accessing the Application

- **Frontend**: http://localhost:5000
- **API**: http://localhost:5000/api
- **Database Studio**: Run `npm run db:studio`

### Default Admin Credentials

After running `npm run dev`, use these credentials to access the admin panel:

- **URL**: http://localhost:5000/auth/admin-login
- **Username**: `admin`
- **Password**: `admin123`

⚠️ **Important**: Change the default password after first login!

### Alternative: Running Components Separately

If you need to run frontend and backend separately:

```bash
# Terminal 1: Backend only
cd server
npm run dev

# Terminal 2: Frontend only (in another terminal)
cd client
npm run dev
```

---

## OCR Technology Setup

The platform supports multiple OCR providers that can be selected by administrators:

### 1. Tesseract (Default - Open Source)

**Status**: ✅ Ready to use (no setup required)
- Pre-configured and works out of the box
- Good for basic document scanning
- No API costs

### 2. Google Document AI

**Setup Requirements**:
1. Create Google Cloud Project
2. Enable Document AI API
3. Create Service Account
4. Download credentials JSON
5. Set environment variable:
   ```bash
   GOOGLE_APPLICATION_CREDENTIALS="/path/to/credentials.json"
   ```

**Pricing**: Pay-per-use based on pages processed

### 3. AWS Textract

**Setup Requirements**:
1. Create AWS Account
2. Create IAM user with Textract permissions
3. Set environment variables:
   ```bash
   AWS_ACCESS_KEY_ID="your-access-key"
   AWS_SECRET_ACCESS_KEY="your-secret-key"
   AWS_REGION="us-east-1"
   ```

**Pricing**: Pay-per-page based on document complexity

### 4. Azure Form Recognizer

**Setup Requirements**:
1. Create Azure Account
2. Create Form Recognizer resource
3. Set environment variables:
   ```bash
   AZURE_FORM_RECOGNIZER_ENDPOINT="https://your-resource.cognitiveservices.azure.com/"
   AZURE_FORM_RECOGNIZER_KEY="your-subscription-key"
   ```

**Pricing**: Subscription-based with free tier available

### OCR Provider Configuration

Administrators can configure OCR providers through the admin dashboard:

1. Login as admin
2. Navigate to Settings → OCR Configuration
3. Select preferred OCR provider
4. Test the provider before enabling
5. Configure fallback providers

---

## AI Services Configuration

### OpenAI Integration

The platform uses OpenAI GPT-4o for:
- Legal document generation
- Argument analysis
- Compliance checking
- Win probability prediction

**Required**: OPENAI_API_KEY in environment variables

**Features**:
- Automatic legal document drafting
- Case analysis and recommendations
- Precedent research assistance
- Legal argument generation

### Usage Monitoring

The application tracks AI usage for:
- Billing optimization
- Performance monitoring
- User limit enforcement
- Cost analysis

---

## Features Overview

### 1. Multi-Role Authentication System

**Admin Role**:
- Template management
- User management
- System configuration
- Analytics dashboard
- OCR provider selection

**Lawyer Role**:
- Document automation
- Case management
- Argument generation
- eCourt integration
- AI-powered analysis

**User Role**:
- Basic document access
- Case tracking
- Notification management

### 2. Document Automation

**Process Flow**:
1. Lawyer uploads documents (PDF, images)
2. OCR extracts text and data
3. AI analyzes and structures information
4. System fits data into admin-created templates
5. Generated documents are reviewed and approved
6. Final documents are digitally signed and stored

**Supported Documents**:
- Property sale deeds
- Rental agreements
- Power of attorney
- Legal contracts
- Court petitions

### 3. Argument Generation

**Input Methods**:
- JSON data files
- PDF document upload
- Manual case information entry
- Voice-to-text input (planned)

**Output**:
- Structured legal arguments
- Precedent analysis
- Counter-argument strategies
- Success probability estimation
- Required documentation lists

### 4. Real-time Processing

**Capabilities**:
- Live OCR processing status
- Real-time collaboration
- Instant notifications
- Live case updates
- Progress tracking

---

## Development Guidelines

### Code Style

**TypeScript Configuration**:
- Strict mode enabled
- No implicit any
- Proper type definitions

**React Best Practices**:
- Functional components with hooks
- Proper error boundaries
- Memoization where appropriate
- Clean component structure

**Database Guidelines**:
- Use Drizzle ORM for all database operations
- Implement proper relations
- Use transactions for complex operations
- Add proper indexes

### File Organization

**Frontend Structure**:
```
client/src/
├── components/
│   ├── ui/           # shadcn/ui components
│   ├── auth/         # Authentication components
│   ├── document/     # Document-related components
│   └── layout/       # Layout components
├── pages/            # Route components
├── hooks/            # Custom hooks
├── lib/              # Utilities
└── types/            # Type definitions
```

**Backend Structure**:
```
server/
├── middleware/       # Express middleware
├── services/         # Business logic
├── seeders/          # Database seeders
├── routes.ts         # API routes
└── index.ts          # Server entry
```

### Testing Strategy

**Frontend Testing**:
```bash
# Run component tests
npm run test:client

# Run E2E tests
npm run test:e2e
```

**Backend Testing**:
```bash
# Run API tests
npm run test:server

# Run integration tests
npm run test:integration
```

---

## Deployment

### Option 1: Replit Deployment

1. Push code to Replit project
2. Set environment variables in Secrets
3. Replit auto-deploys on code changes

### Option 2: Vercel Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod

# Set environment variables
vercel env add DATABASE_URL
vercel env add OPENAI_API_KEY
# ... add all required variables
```

### Option 3: Railway/Render

1. Connect GitHub repository
2. Set environment variables in dashboard
3. Deploy from main branch

### Production Checklist

- [ ] Environment variables configured
- [ ] Database migrated
- [ ] Admin user created
- [ ] OCR providers tested
- [ ] AI services verified
- [ ] SSL certificates configured
- [ ] Domain configured
- [ ] Monitoring set up
- [ ] Backup strategy implemented

---

## Troubleshooting

### Common Issues

**1. Database Connection Errors**
```bash
# Test connection
npm run db:studio

# Check environment variables
echo $DATABASE_URL

# Verify database exists
psql $DATABASE_URL -c "SELECT version();"
```

**2. OCR Processing Failures**
- Check API keys are valid
- Verify service quotas
- Test with smaller documents
- Check network connectivity

**3. AI Service Errors**
- Verify OpenAI API key
- Check API usage limits
- Monitor rate limits
- Validate request formats

**4. Frontend Build Issues**
```bash
# Clear node modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Vite cache
npm run dev -- --force
```

**5. Authentication Issues**
- Check JWT secret configuration
- Verify token expiration
- Clear browser storage
- Check user roles

### Performance Optimization

**Database**:
- Add indexes for frequently queried columns
- Use connection pooling
- Implement query caching
- Monitor slow queries

**Frontend**:
- Implement code splitting
- Optimize bundle size
- Use React.memo for expensive components
- Implement virtual scrolling for large lists

**Backend**:
- Implement response caching
- Use compression middleware
- Optimize API response sizes
- Monitor memory usage

### Monitoring & Logging

**Application Monitoring**:
```bash
# Check application logs
npm run logs

# Monitor database performance
npm run db:studio

# Check API response times
npm run test:performance
```

**Production Monitoring**:
- Set up error tracking (Sentry)
- Implement health checks
- Monitor database connections
- Track API usage metrics

---

## Support & Resources

### Documentation
- [React Documentation](https://react.dev/)
- [Drizzle ORM Docs](https://orm.drizzle.team/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [OpenAI API Docs](https://platform.openai.com/docs)

### Community
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Node.js Documentation](https://nodejs.org/docs/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

### Getting Help

For project-specific issues:
1. Check this documentation
2. Review error logs
3. Test with minimal examples
4. Check environment configuration
5. Verify all dependencies are installed

---

This comprehensive guide should help you set up, understand, and run the Advocate AI Pro platform successfully. The project is designed to be developer-friendly while providing powerful legal technology capabilities.