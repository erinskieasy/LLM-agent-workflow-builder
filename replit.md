# Overview

This is a visual node-based processing pipeline application built with React and TypeScript. The app provides a canvas interface where users can create workflows by connecting input circles (data sources) to processor boxes (AI/OpenAI processing units) and output cards (result display). Users can input data in multiple formats (text, JSON, CSV), configure processing instructions with various AI model parameters, and chain multiple processors together to create complex data transformation pipelines.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

**Framework**: React with TypeScript using Vite as the build tool and development server

**UI Library**: shadcn/ui components built on top of Radix UI primitives with Tailwind CSS for styling

**Canvas/Flow Interface**: React Flow (@xyflow/react) for the node-based visual interface, allowing users to create, connect, and manipulate processing nodes

**State Management**: React hooks for local state management with localStorage for persistence of graph data and global settings. Canvas ref (forwardRef/useImperativeHandle) exposes getGraph() and loadGraphData() to the parent page.

**Routing**: Wouter for lightweight client-side routing. Pages: `/` (canvas), `/deploy` (chat interface)

**Data Fetching**: TanStack React Query for API state management and caching

## Backend Architecture

**Server Framework**: Express.js with TypeScript for the REST API backend

**Development Setup**: Custom Vite integration for development mode with middleware support

**Storage Interface**: Abstracted storage layer with in-memory implementation (MemStorage) for user data, saved canvases, and global config

**Route Structure**: Modular route registration system with centralized error handling

**API Endpoints**:
- `GET/POST /api/canvases` - List and create saved canvases
- `GET/PATCH/DELETE /api/canvases/:id` - Get, update, delete a saved canvas
- `GET/PUT /api/config` - Get and save global configuration/settings

## Data Storage Solutions

**Database ORM**: Drizzle ORM configured for PostgreSQL with Neon Database (@neondatabase/serverless) as the serverless database provider

**Schema Management**: Centralized schema definitions in shared directory with Zod validation for type safety. Tables: users, saved_canvases (name, nodes jsonb, edges jsonb, timestamps), global_config (settings jsonb)

**Local Persistence**: localStorage for client-side persistence of canvas graphs and user settings (synced with server)

## Node Types

- **InputCircle**: Data source node supporting text, JSON, and CSV input modes
- **ProcessorBox**: AI processing node with configurable instructions (drag-to-reorder), model selection, temperature, max tokens, JSON mode, and optional API override
- **OutputCard**: Result display node with copy-to-clipboard and download functionality

Each node has hover-visible action buttons: duplicate (blue) and delete (red).

## Pages

- **Canvas Page** (`/`): Main workflow editor with toolbar (Test Pipeline, Deploy Pipeline, Add Processor/Input/Output), settings gear, and pull-out saved canvases panel
- **Deploy Page** (`/deploy`): Chat interface that loads the saved pipeline, sends user messages as input, runs the pipeline, and displays outputs as chat responses. Breadcrumbs navigate back to canvas.

## External Service Integrations

**OpenAI API**: Direct client-side integration with OpenAI-compatible endpoints for AI processing. Mock mode activates when no API key is configured.

**CSV Processing**: Papa Parse library for robust CSV file parsing and manipulation

**Font Integration**: Google Fonts integration (Architects Daughter, DM Sans, Fira Code, Geist Mono)

**Replit Integration**: Development environment integration with Replit-specific plugins and error overlay
