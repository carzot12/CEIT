# Praktikum Logbuch

## Overview

An English-language internship logbook for civil engineering students. The application helps students document their internship experience by tracking work hours, managing daily tasks, and recording learning experiences. It features a modern React frontend with a Node.js/Express backend, PostgreSQL database, and Replit OAuth authentication.

### Core Features
- **Multiple Internship Projects**: Track multiple internships with status (active/completed/archived), company details, and date tracking
- **Project Completion**: Complete internships with feedback, self-reflection, skills learned, and 1-5 star rating
- **Project Summary**: View aggregated data (total hours, work days, tasks, logs, vocabulary) for each project
- **Time Tracking**: Daily work hours with start/end times, break duration, automatic overtime calculation (8h standard), CSV export and print
- **To-Do Lists**: Task management with priority levels (low/medium/high), due dates, completion tracking, CSV export and print
- **Daily Logbook**: Document learning experiences, challenges faced, and problems encountered during internship
- **Vocabulary Register**: Collect technical terms with manual translation entry, supports 10 languages (de, en, es, fr, it, pt, tr, pl, ru, zh), CSV export and print functionality
- **Company Settings**: Customizable branding with logo upload and construction site details
- **Account Management**: Delete account feature removes all user data (projects, entries, logs, vocabulary) and allows re-registration

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript, bundled by Vite
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state, with automatic cache invalidation
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom theme configuration (Deep Navy & Slate color scheme)
- **Animations**: Framer Motion for page transitions and UI animations
- **Fonts**: Inter (sans-serif) and Oswald (display)

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript compiled with tsx for development, esbuild for production
- **API Design**: RESTful endpoints defined in shared route schemas with Zod validation
- **File Uploads**: Multer for handling company logo uploads

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` for shared type definitions
- **Migrations**: Drizzle Kit with `db:push` command for schema synchronization
- **Session Storage**: PostgreSQL-backed sessions via connect-pg-simple

### Authentication
- **Provider**: Replit OpenID Connect (OAuth)
- **Session Management**: Express-session with PostgreSQL store
- **User Model**: Stored in `users` table with profile information synced from Replit

### Key Design Patterns
- **Shared Types**: Schema and route definitions shared between client and server in `/shared`
- **Path Aliases**: `@/` for client source, `@shared/` for shared code
- **Protected Routes**: Frontend checks authentication state, redirects to `/api/login` for OAuth flow
- **Optimistic Updates**: React Query mutations with cache invalidation for real-time UI updates

## External Dependencies

### Database
- PostgreSQL (required, connection via `DATABASE_URL` environment variable)
- Drizzle ORM for type-safe database operations

### Authentication
- Replit OAuth (OIDC) - requires `REPL_ID`, `ISSUER_URL`, and `SESSION_SECRET` environment variables
- Passport.js with OpenID Connect strategy

### Third-Party Services
- Google Fonts API for Inter and Oswald typefaces

### Key NPM Packages
- `@tanstack/react-query`: Server state management
- `drizzle-orm` / `drizzle-kit`: Database ORM and migrations
- `openid-client`: OpenID Connect authentication
- `passport` / `passport-local`: Authentication middleware
- `multer`: File upload handling
- `framer-motion`: Animation library
- `date-fns`: Date formatting utilities
- `zod`: Runtime schema validation