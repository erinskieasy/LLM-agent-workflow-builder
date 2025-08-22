# Overview

This is a visual node-based processing pipeline application built with React and TypeScript. The app provides a canvas interface where users can create workflows by connecting input circles (data sources) to processor boxes (AI/OpenAI processing units) and output cards (result display). Users can input data in multiple formats (text, JSON, CSV), configure processing instructions with various AI model parameters, and chain multiple processors together to create complex data transformation pipelines.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

**Framework**: React with TypeScript using Vite as the build tool and development server

**UI Library**: shadcn/ui components built on top of Radix UI primitives with Tailwind CSS for styling

**Canvas/Flow Interface**: React Flow (@xyflow/react) for the node-based visual interface, allowing users to create, connect, and manipulate processing nodes

**State Management**: React hooks for local state management with localStorage for persistence of graph data and global settings

**Routing**: Wouter for lightweight client-side routing

**Data Fetching**: TanStack React Query for API state management and caching

## Backend Architecture

**Server Framework**: Express.js with TypeScript for the REST API backend

**Development Setup**: Custom Vite integration for development mode with middleware support

**Storage Interface**: Abstracted storage layer with in-memory implementation (MemStorage) for user data, designed to be easily swapped for database implementations

**Route Structure**: Modular route registration system with centralized error handling

## Data Storage Solutions

**Database ORM**: Drizzle ORM configured for PostgreSQL with Neon Database (@neondatabase/serverless) as the serverless database provider

**Schema Management**: Centralized schema definitions in shared directory with Zod validation for type safety

**Local Persistence**: localStorage for client-side persistence of canvas graphs and user settings

**Session Management**: Session storage using connect-pg-simple for PostgreSQL-backed sessions

## Authentication and Authorization

**User Schema**: Basic user authentication system with username/password stored in PostgreSQL

**Session Management**: Express sessions with PostgreSQL storage backend

**Password Security**: Secure password handling (implementation details in backend storage layer)

## External Service Integrations

**OpenAI API**: Direct integration with OpenAI-compatible endpoints for AI processing

**CSV Processing**: Papa Parse library for robust CSV file parsing and manipulation

**Font Integration**: Google Fonts integration (Architects Daughter, DM Sans, Fira Code, Geist Mono)

**Replit Integration**: Development environment integration with Replit-specific plugins and error overlay

The application follows a modular architecture with clear separation between the visual canvas interface, data processing pipeline, and external AI service integration. The node-based design allows for flexible workflow creation while maintaining type safety throughout the stack.