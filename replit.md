# Advocate AI Pro - AI-Powered Legal Platform

## Overview

Advocate AI Pro is a comprehensive legal technology platform built with a modern full-stack architecture. The application serves three distinct user roles (Admin, Lawyer, User) and provides AI-powered document automation, eCourt integration, and legal analysis tools. The platform leverages advanced OCR technology, natural language processing, and OpenAI integration to streamline legal workflows, particularly focusing on Indian legal requirements including document templates, malkiyat calculations, and court compliance.

## Recent Updates (August 2025)

### ✅ Completed Features
- **Admin Authentication System**: Secure admin portal with dedicated login at `/auth/admin-login`
- **Database Seeding**: Automatic creation of admin user, legal templates, and location data
- **Enhanced OCR Service**: Multi-provider OCR support (Tesseract, Google Vision, AWS Textract, Azure)
- **Argument Generator**: AI-powered legal argument generation from JSON/PDF inputs
- **Template Management**: Admin can create and manage legal document templates
- **Real-time Processing**: Live OCR processing and document automation

### 🚀 Major Improvements
- **Multi-OCR Technology**: Administrators can select from multiple OCR providers
- **Comprehensive Documentation**: Complete setup guides and Supabase migration documentation
- **Automated Seeding**: Default admin user, templates, and location data created on startup
- **Enhanced Security**: Role-based access control and secure admin authentication
- **Production Ready**: Full deployment guides for multiple hosting platforms

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript in SPA (Single Page Application) mode
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent design system
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: Zustand for global state with persistence middleware for authentication
- **Data Fetching**: TanStack React Query for server state management and caching
- **Form Handling**: React Hook Form with Zod validation for type-safe form schemas

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ESNext modules
- **Authentication**: JWT-based authentication with bcrypt for password hashing
- **Middleware**: Role-based access control with custom authentication middleware
- **API Design**: RESTful API structure with proper error handling and logging

### Database Design
- **ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL with Neon serverless database
- **Schema**: Comprehensive schema supporting multi-role authentication, document templates, location-based data, case management, and AI-generated content
- **Migrations**: Drizzle Kit for database schema management and migrations

### AI Integration Strategy
- **Primary AI Service**: OpenAI GPT-4o for legal document generation and analysis
- **OCR Processing**: Modular OCR service architecture designed for integration with AWS Textract, Google Document AI, or Azure Form Recognizer
- **Document Processing**: Automated extraction of structured data from legal documents (Aadhaar cards, PAN cards, property papers)
- **Legal Compliance**: AI-powered draft compliance checking and citation verification

### Authentication & Authorization
- **Multi-Role System**: Three-tier role system (Admin, Lawyer, User)
- **Lawyer Authentication**: Special CRN (Certificate Registration Number) based authentication
- **Session Management**: JWT tokens with configurable expiration
- **Route Protection**: Component-level route guards with role-based access control

### Document Management System
- **Template Engine**: Admin-managed legal document templates with placeholder system
- **OCR Pipeline**: Document scanning, text extraction, and structured data parsing
- **Calculation Engine**: Automated malkiyat (property value) calculations using land area and circle rates
- **Export System**: Multi-format document export (PDF, Word) with preserved formatting

### External Service Architecture
- **Email Notifications**: Nodemailer integration for automated legal notifications
- **SMS Integration**: Prepared architecture for SMS services (Twilio-ready)
- **File Storage**: File upload system with validation and processing pipeline
- **Court Integration**: Modular design for eCourt API integration with case data synchronization

### Development & Build System
- **Build Tool**: Vite for fast development and optimized production builds
- **Development Environment**: Hot module replacement with error overlay
- **Code Quality**: TypeScript strict mode with comprehensive type checking
- **Environment Management**: Separate development and production configurations

### Security Measures
- **Input Validation**: Zod schemas for runtime type checking and validation
- **Authentication**: Secure JWT implementation with proper token management
- **Authorization**: Role-based access control at both route and API levels
- **Data Sanitization**: Input sanitization and SQL injection prevention through ORM

## External Dependencies

### Core AI Services
- **OpenAI API**: GPT-4o integration for legal document generation, compliance checking, and legal analysis
- **OCR Services**: Architecture supports AWS Textract, Google Document AI, or Azure Form Recognizer for document processing

### Database & Infrastructure
- **Neon Database**: PostgreSQL serverless database for production deployment
- **WebSocket Support**: Real-time communication capabilities for live updates

### Communication Services
- **SMTP Email**: Nodemailer with configurable SMTP providers (Gmail, SendGrid)
- **SMS Services**: Prepared integration points for Twilio or similar SMS providers

### Development Tools
- **Replit Integration**: Development environment optimization with cartographer and runtime error modal
- **Font Services**: Google Fonts integration for typography (DM Sans, Geist Mono, Architects Daughter)

### UI Component Libraries
- **Radix UI**: Comprehensive set of accessible, unstyled UI primitives
- **Lucide Icons**: Icon library for consistent iconography
- **Embla Carousel**: Carousel component for content presentation
- **React Day Picker**: Date selection components for legal document dates

### Utility Libraries
- **date-fns**: Date manipulation and formatting for legal document dates
- **class-variance-authority**: Type-safe utility for styling variants
- **clsx**: Conditional className utility for dynamic styling