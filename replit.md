# ChatGPT-Style Chat Interface

## Overview

This is a modern chat interface application inspired by ChatGPT and Claude, built with React, Express, and TypeScript. The application uses Puter AI for LLM capabilities - no API keys required. It features a split-layout design with a collapsible sidebar and a centered conversation area optimized for readability.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- **React 18** with TypeScript for type-safe component development
- **Vite** as the build tool and development server with hot module replacement
- **Wouter** for lightweight client-side routing
- **TanStack Query** (React Query) for server state management

**UI Component System**
- **shadcn/ui** components built on Radix UI primitives for accessible, customizable components
- **Tailwind CSS** for utility-first styling with custom design tokens
- Component library follows the "New York" style variant with CSS variables for theming
- Custom color system supporting light/dark modes through HSL-based CSS variables

**State Management Strategy**
- Local component state with React hooks for UI interactions
- No API keys required - uses Puter AI client-side integration

**Design System**
- ChatGPT-inspired minimal interface with system fonts (Inter/System UI)
- Consistent spacing using Tailwind's spacing scale (2, 4, 6, 8, 12, 16)
- Split layout: 16-20% sidebar + 80-84% main chat area
- Centered conversation column with max-width of 48rem for optimal readability
- Message components with distinct styling for user vs assistant messages

### Backend Architecture

**Server Framework**
- **Express.js** with TypeScript for type-safe backend development
- HTTP server wrapped with Node's `http.createServer`
- Development mode uses Vite middleware integration for HMR
- Production mode serves static files from dist directory

**API Structure**
- RESTful endpoint: `POST /api/upload` for file processing (PDF, DOCX, images, text)
- File processing with multer, pdf-parse, and mammoth

**AI Provider Integration**
- **Puter AI** - client-side integration via Puter SDK
- Uses claude-sonnet-4-20250514 model with streaming support
- No API keys required - Puter handles authentication

**Build & Deployment**
- Custom build script using esbuild for server bundling
- Selective dependency bundling (allowlist) to reduce cold start times
- Vite handles client build with optimized chunking
- Single production command builds both client and server

### External Dependencies

**AI Services**
- **Puter AI**: Client-side LLM integration loaded via `<script src="https://js.puter.com/v2/">`

**UI Libraries**
- **Radix UI**: Accessible component primitives for dialogs, dropdowns, tooltips, etc.
- **Lucide React**: Icon library for consistent iconography

**Development Tools**
- **Replit Plugins**: Custom Vite plugins for runtime error overlay, cartographer, and dev banner
- **Google Fonts**: Loaded for various font families
- **PostCSS with Autoprefixer**: CSS processing pipeline

**Utilities**
- **clsx & tailwind-merge**: Utility for conditional className composition
- **class-variance-authority**: Type-safe component variant handling
- **date-fns**: Date manipulation and formatting
- **nanoid**: Unique ID generation for cache busting and identifiers
