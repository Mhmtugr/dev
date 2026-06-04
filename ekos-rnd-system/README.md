# EKOS ELEKTRİK - Enterprise R&D Project Management System

A full-stack, production-ready application for managing R&D projects, phases, and technical testing with real-time collaboration features.

## 🏗️ Architecture

This is a monorepo project with:
- **Backend**: NestJS + TypeScript (Strict Mode) + Prisma ORM
- **Frontend**: Next.js 14+ (App Router) + TanStack Table + Zustand
- **Database**: PostgreSQL + Redis
- **Real-time**: Socket.io for live updates and cursor tracking
- **Authentication**: JWT + bcrypt

## 📦 Project Structure

```
ekos-rnd-system/
├── apps/
│   ├── backend/       # NestJS API server
│   └── frontend/      # Next.js web application
├── packages/
│   └── shared/        # Shared types and constants
└── package.json       # Workspace root
```

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18
- npm >= 9
- PostgreSQL 14+
- Redis 7+

### Setup

1. Clone and navigate to project:
```bash
cd ekos-rnd-system
```

2. Install dependencies:
```bash
npm install
```

3. Setup environment variables:
```bash
cp .env.example .env.local
# Edit .env.local with your PostgreSQL and Redis URLs
```

4. Setup database:
```bash
cd apps/backend
npx prisma migrate dev --name init
npx prisma db seed
cd ../..
```

5. Start development servers:
```bash
npm run dev
```

The application will be available at:
- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:3000
- **API Docs**: http://localhost:3000/api

## 🌐 Use Without Local Node/npm
If you cannot install Node.js on your company PC, you can run this project in a browser-based remote environment.

### Option 1: GitHub Codespaces
1. Push the repo to GitHub.
2. Open the repo in Codespaces.
3. The included `.devcontainer/devcontainer.json` will install Node and run `npm install` automatically.
4. Use the forwarded ports 3000 and 3001 to access the API and frontend.

### Option 2: Gitpod
1. Push the repo to GitHub.
2. Open it with Gitpod:
```bash
https://gitpod.io/#<your-github-repo-url>
```
3. The included `.gitpod.yml` will install dependencies and run `npm run dev`.
4. Open port 3001 in the Gitpod preview to use the frontend.

These options avoid installing Node/npm locally and let you run the full stack from the browser.

## 🗄️ Database Schema

### Core Tables
- **User**: System users with roles (ADMIN, PM, ENGINEER, VIEWER)
- **Project**: R&D projects with timeline and status tracking
- **ProjectPhase**: Project phases with responsible engineers and milestones
- **TechnicalTest**: Technical test cases (IEC standards, etc.)
- **AuditLog**: Granular audit trail for all data changes

### Multi-tenancy
All tables support multi-tenancy via `tenant_id` field.

## 🔐 Authentication

- JWT-based authentication (7-day expiration by default)
- Passwords hashed with bcrypt
- Role-based access control (RBAC) on all endpoints
- Tenant isolation enforced at service layer

## 🔄 Real-time Features

- **Live table updates**: Data changes broadcast to all connected clients
- **Cursor tracking**: See who is currently editing which records
- **Active users list**: Real-time presence awareness
- **WebSocket namespace**: `/projects` for project-specific events

## 📊 Features

- ✅ Complete CRUD for Projects, Phases, and Tests
- ✅ Granular audit trail (all field changes tracked)
- ✅ Real-time collaboration with cursor tracking
- ✅ Multi-tenant support
- ✅ Role-based access control
- ✅ TanStack Table with sort/filter/pagination
- ✅ Reporting dashboards with KPIs and charts
- ✅ Responsive UI with TailwindCSS + shadcn/ui

## 🛠️ Development

### Backend Development

```bash
cd apps/backend

# Start dev server
npm run dev

# Run migrations
npx prisma migrate dev

# Seed database
npx prisma db seed

# View database UI
npx prisma studio

# Run tests
npm run test
```

### Frontend Development

```bash
cd apps/frontend

# Start dev server
npm run dev

# Build for production
npm run build

# Run production build
npm run start
```

## 📝 API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login with credentials

### Projects
- `GET /projects` - List projects (paginated, filterable)
- `GET /projects/:id` - Get project details with phases and tests
- `POST /projects` - Create new project
- `PATCH /projects/:id` - Update project
- `DELETE /projects/:id` - Delete project

### Phases
- `GET /projects/:projectId/phases` - List project phases
- `POST /projects/:projectId/phases` - Create phase
- `PATCH /projects/:projectId/phases/:phaseId` - Update phase
- `DELETE /projects/:projectId/phases/:phaseId` - Delete phase

### Tests
- `GET /projects/:projectId/tests` - List project tests
- `POST /projects/:projectId/tests` - Create test
- `PATCH /projects/:projectId/tests/:testId` - Update test
- `DELETE /projects/:projectId/tests/:testId` - Delete test

### Audit
- `GET /audit-logs` - List audit logs with filtering

### Users
- `GET /users` - List users
- `GET /users/active` - Get currently active users

## 🐳 Docker (Future)

Dockerfiles and docker-compose.yml will be added for containerized deployment.

## 📄 License

MIT
