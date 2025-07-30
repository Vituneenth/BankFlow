# MultiBank Insight - Personal Finance Management Application

## Overview

MultiBank Insight is a comprehensive personal finance management application designed specifically for Indian banking and financial management. The application allows users to manage multiple bank accounts, track spending, set budgets, monitor bills, and gain insights into their financial habits through an intuitive web interface. Now features real bank integration capabilities through India's Account Aggregator framework for automatic transaction sync.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Full-Stack Architecture
The application follows a monorepo structure with a clear separation between client and server code:

- **Frontend**: React-based SPA using Vite as the build tool
- **Backend**: Express.js server with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Replit OpenID Connect (OIDC) integration
- **UI Framework**: Shadcn/ui components with Tailwind CSS

### Directory Structure
```
├── client/          # React frontend application
├── server/          # Express.js backend
├── shared/          # Shared schemas and types
├── migrations/      # Database migration files
└── dist/           # Production build output
```

## Key Components

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query for server state management
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with dark theme support
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Server**: Express.js with TypeScript
- **Database ORM**: Drizzle with PostgreSQL dialect
- **Authentication**: Passport.js with OpenID Connect strategy
- **Session Management**: Express sessions with PostgreSQL store
- **Database Provider**: Neon serverless PostgreSQL

### Database Schema
The application uses a comprehensive schema supporting:
- **Users**: Profile information, authentication data
- **Bank Accounts**: Multi-bank account management with connection status and sync capabilities
- **Transactions**: Financial transaction tracking with categorization and external ID support
- **Spending Limits**: Monthly budget management with alert thresholds
- **Bills**: Recurring bill tracking and reminders
- **Alerts**: User notification system for various financial events
- **Bank Sync Sessions**: Track Account Aggregator consent and sync operations
- **Custom Banks**: Support for banks not in the standard list (cooperative banks, etc.)
- **Sessions**: Secure session storage

## Data Flow

### Authentication Flow
1. User initiates login through Replit OIDC
2. Server validates authentication with Replit's identity provider
3. User session is created and stored in PostgreSQL
4. Client receives authentication status and user profile

### Transaction Processing
1. User adds bank account with initial balance
2. Transactions can be manually entered or automatically synced from banks via Account Aggregator
3. Bank integration pulls 2-year transaction history through secure consent-based access
4. Spending is automatically categorized and tracked against monthly limits
5. Alerts are generated based on spending thresholds
6. Dashboard provides real-time financial overview with live bank data

### State Management
- Server state managed through TanStack Query with automatic caching
- Client state minimal due to server-driven approach
- Real-time updates through query invalidation
- Optimistic updates for better user experience

## External Dependencies

### Core Dependencies
- **Database**: Neon PostgreSQL serverless database
- **Authentication**: Replit OIDC for user authentication
- **WebSocket**: For Neon serverless database connections
- **Charts**: Recharts for data visualization
- **Bank Integration**: Account Aggregator APIs (Setu/Yodlee) for real bank data access
- **Date Utilities**: date-fns for date manipulation and formatting

### UI Dependencies
- **Component Library**: Extensive Radix UI primitives
- **Icons**: Lucide React icon library
- **Styling**: Tailwind CSS with custom design tokens
- **Forms**: React Hook Form with Zod schema validation

### Development Tools
- **Build Tool**: Vite with React plugin
- **Database Toolkit**: Drizzle Kit for migrations
- **TypeScript**: Full type safety across the stack
- **Development**: Hot reload and error overlay support

### Banking Integration Features
- **Account Aggregator Framework**: RBI-compliant data access through licensed providers
- **Multi-Bank Support**: 15+ major Indian banks with AA support
- **Custom Bank Support**: Add cooperative banks and regional banks manually
- **Transaction Sync**: Automatic 2-year transaction history import
- **Consent Management**: User-controlled bank data access with secure consent flow
- **Real-time Sync**: Background transaction synchronization with error handling

## Deployment Strategy

### Build Process
1. **Frontend Build**: Vite builds React application to `dist/public`
2. **Backend Build**: esbuild bundles Express server to `dist/index.js`
3. **Database Setup**: Drizzle migrations ensure schema consistency

### Environment Configuration
- **Development**: Local development with Vite dev server
- **Production**: Express serves static files and API endpoints
- **Database**: Environment-specific DATABASE_URL configuration
- **Sessions**: Secure session secret management

### Hosting Considerations
- Designed for Replit deployment with integrated authentication
- Database migrations handled through Drizzle Kit
- Static asset serving through Express in production
- WebSocket support for serverless database connections

The architecture prioritizes developer experience with hot reload, type safety, and modern tooling while maintaining production-ready performance and security standards. The application is specifically optimized for Indian financial services with appropriate currency formatting, bank integration patterns, and regulatory considerations.