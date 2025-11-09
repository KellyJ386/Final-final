# Ice Rink Management SaaS Platform

A comprehensive facility management solution designed specifically for ice skating facilities, recreational centers, and multi-sport complexes.

## Overview

The Ice Rink Management SaaS Platform streamlines complex operational tasks including:
- Ice quality monitoring and depth measurement
- Incident reporting and management
- Facility maintenance checklists
- Staff scheduling and time management
- Equipment and asset tracking
- Program management and registration
- Customer engagement portal
- Analytics and reporting

## Technology Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **UI Library**: Tailwind CSS + shadcn/ui
- **State Management**: React Query + Zustand
- **Forms**: React Hook Form + Zod
- **Routing**: React Router v6

### Backend
- **Runtime**: Node.js 20+
- **Framework**: Express with TypeScript
- **Database**: PostgreSQL (Supabase)
- **Authentication**: Supabase Auth
- **Storage**: Supabase Storage
- **Validation**: Zod

### Infrastructure
- **Database**: Supabase PostgreSQL
- **Authentication**: Supabase Auth (RBAC)
- **File Storage**: Supabase Storage
- **Hosting**: Vercel (Frontend) + Railway (Backend)

## Project Structure

```
Final-final/
├── frontend/          # React + TypeScript frontend application
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── modules/       # Feature modules (Ice Depth, Incidents, Checklists)
│   │   ├── hooks/         # Custom React hooks
│   │   ├── lib/           # Utilities and helpers
│   │   ├── types/         # TypeScript type definitions
│   │   └── App.tsx        # Root application component
│   └── package.json
├── backend/           # Node.js + Express API server
│   ├── src/
│   │   ├── routes/        # API route handlers
│   │   ├── middleware/    # Express middleware
│   │   ├── services/      # Business logic
│   │   ├── db/            # Database queries and migrations
│   │   └── server.ts      # Application entry point
│   └── package.json
├── shared/            # Shared types and utilities
│   └── types/         # Common TypeScript definitions
├── supabase/          # Supabase configuration
│   ├── migrations/    # Database migrations
│   └── seed.sql       # Sample data for development
└── docs/              # Documentation
    └── API.md         # API documentation
```

## Phase 1 Modules (Current Release)

### ✅ Module 1: Ice Depth Measurement & Quality Monitoring
- Grid-based ice depth input system
- Visual heat map representation
- Historical trending and comparison
- Automated alerts for anomalies
- Mobile-optimized interface

### ✅ Module 2: Incident Reporting & Management
- Comprehensive incident documentation
- Photo attachment capabilities
- Witness statement collection
- Follow-up task tracking
- Safety trend analysis

### ✅ Module 4: Facility Checklist System
- Customizable checklist templates
- Daily/weekly/monthly schedules
- Photo documentation
- Digital signature capture
- Completion tracking and accountability

## Getting Started

### Prerequisites

- Node.js 20 or higher
- npm or yarn
- Supabase account (free tier available)
- Git

### Environment Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Final-final
   ```

2. **Install dependencies**
   ```bash
   # Install all dependencies (frontend + backend)
   npm install
   ```

3. **Configure environment variables**

   Create `.env` files in both frontend and backend directories:

   **Frontend** (`frontend/.env.local`):
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_API_URL=http://localhost:3001
   ```

   **Backend** (`backend/.env`):
   ```env
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_SERVICE_KEY=your_supabase_service_role_key
   PORT=3001
   NODE_ENV=development
   ```

4. **Set up Supabase**

   - Create a new project at [supabase.com](https://supabase.com)
   - Copy your project URL and keys
   - Run the database migrations:
     ```bash
     cd supabase
     # Apply migrations using Supabase CLI or dashboard SQL editor
     ```

5. **Start development servers**

   ```bash
   # Start both frontend and backend concurrently
   npm run dev
   ```

   Or start them separately:
   ```bash
   # Terminal 1 - Backend
   cd backend && npm run dev

   # Terminal 2 - Frontend
   cd frontend && npm run dev
   ```

6. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3001
   - API Documentation: http://localhost:3001/api-docs

## Development

### Running Tests
```bash
npm test                 # Run all tests
npm run test:frontend    # Frontend tests only
npm run test:backend     # Backend tests only
```

### Code Quality
```bash
npm run lint            # Lint all code
npm run format          # Format with Prettier
npm run type-check      # TypeScript type checking
```

### Database Migrations
```bash
cd backend
npm run migrate:create <migration-name>  # Create new migration
npm run migrate:up                       # Run pending migrations
npm run migrate:down                     # Rollback last migration
```

## Deployment

### Frontend (Vercel)
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Backend (Railway)
1. Connect your GitHub repository to Railway
2. Set environment variables in Railway dashboard
3. Deploy automatically on push to main branch

## Architecture Decisions

### Multi-Tenancy
The platform uses row-level security (RLS) in PostgreSQL to ensure complete data isolation between organizations. Each user belongs to an organization, and all queries are automatically scoped to that organization.

### Authentication Flow
1. User logs in via Supabase Auth
2. JWT token contains user ID and organization ID
3. Backend validates token on each request
4. Database RLS policies enforce data access rules

### Offline Support
Phase 1 modules support offline operation using:
- Service Workers for asset caching
- IndexedDB for local data storage
- Automatic sync when connection is restored

## API Documentation

API endpoints are documented using OpenAPI 3.0. Access interactive documentation at:
- Development: http://localhost:3001/api-docs
- Production: https://api.yourdomain.com/api-docs

## Security

- All API endpoints require authentication
- Row-level security enforces multi-tenant isolation
- Passwords are hashed using bcrypt
- File uploads are scanned for malware
- CORS is configured for allowed origins only
- Rate limiting prevents abuse
- Input validation on all endpoints

## Support & Contributing

- **Documentation**: See `/docs` folder
- **Issues**: Report bugs via GitHub Issues
- **Contributing**: See CONTRIBUTING.md

## License

Proprietary - All Rights Reserved

## Roadmap

### Phase 2: Staff & Resources (Months 5-8)
- Staff Scheduling & Time Management
- Equipment & Asset Tracking
- Calendar integrations
- Notification system

### Phase 3: Customer Experience (Months 9-12)
- Program Management
- Customer Portal
- Payment processing
- Mobile apps (iOS/Android)

### Phase 4: Analytics & Optimization (Months 13-16)
- Advanced reporting and analytics
- Custom dashboards
- API for integrations
- Performance optimization

## Contact

For questions or support, contact: support@icerinkplatform.com
