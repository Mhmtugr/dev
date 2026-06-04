# 🚀 EKOS R&D System - Setup Guide

This guide will help you set up and run the EKOS Enterprise R&D Project, Phase & Technical Testing Management System.

## 📋 Prerequisites

Before you begin, ensure you have installed:

- **Node.js** >= 18.0.0 ([Download](https://nodejs.org/))
- **npm** >= 9.0.0 (comes with Node.js)
- **PostgreSQL** >= 14 ([Download](https://www.postgresql.org/))
- **Redis** >= 7 ([Download](https://redis.io/)) OR use Docker
- **Git** (optional, for version control)
- **Docker & Docker Compose** (optional, for containerized setup)

## 🏃 Quick Start (Development)

### 1. Clone or Navigate to Project

```bash
cd C:\dev\ekos-rnd-system
```

### 2. Install Dependencies

```bash
npm install
```

This will install dependencies for all workspaces (backend, frontend, shared).

### 3. Setup Environment Variables

Create `.env.local` in the root directory (already provided):

```bash
# Backend
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/ekos_rnd_dev
REDIS_URL=redis://localhost:6379
JWT_SECRET=ekos-super-secret-jwt-key-change-in-production-2024
JWT_EXPIRATION=7d

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_WS_URL=ws://localhost:3000
```

### 4. Database Setup

```bash
cd apps/backend

# Run migrations
npx prisma migrate dev --name init

# Seed database with sample data
npx prisma db seed

# (Optional) Open Prisma Studio to view database
npx prisma studio
```

### 5. Start Development Servers

**Terminal 1 - Backend (NestJS on port 3000):**
```bash
cd apps/backend
npm run dev
```

**Terminal 2 - Frontend (Next.js on port 3001):**
```bash
cd apps/frontend
npm run dev
```

The application will be available at:
- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:3000
- **WebSocket**: ws://localhost:3000/projects

### 6. Login

Use the default seed credentials:
- **Email**: admin@ekos.com
- **Password**: Test@123456

## 🐳 Docker Setup (Production-Ready)

### Prerequisites

- Docker & Docker Compose installed

### Run with Docker Compose

```bash
docker-compose up -d
```

This will start:
- PostgreSQL on port 5432
- Redis on port 6379
- Backend API on port 3000
- Frontend on port 3001

Access the application at http://localhost:3001

### Stop Services

```bash
docker-compose down
```

## 📊 Database Schema

The system includes these core tables:

### Users
- Roles: ADMIN, PM, ENGINEER, VIEWER
- JWT-based authentication
- Tenant isolation

### Projects
- Core project data with timeline
- Status: PLANNING, ACTIVE, ON_HOLD, COMPLETED, CANCELLED
- Priority levels: LOW, MEDIUM, HIGH, CRITICAL

### ProjectPhases
- Phase management within projects
- Progress tracking (0-100%)
- Responsible engineer assignment

### TechnicalTests
- Test case tracking
- Results: SUCCESS, FAIL, WAIT
- Laboratory tracking

### AuditLog
- Granular audit trail for all changes
- Tracks user, action, old/new values
- JSONB storage for complex data

## 🔐 Authentication

The system uses JWT (JSON Web Tokens) for authentication:

1. **Login** → POST `/auth/login` → Receive JWT token
2. **API Requests** → Include `Authorization: Bearer <token>` header
3. **WebSocket** → Pass token in connection handshake
4. **Token Expiration** → 7 days (configurable)

### Default Users (from seed data):

| Email | Password | Role |
|-------|----------|------|
| admin@ekos.com | Test@123456 | ADMIN |
| ersegun.kaptan@ekos.com | Test@123456 | PM |
| batuhan.keskin@ekos.com | Test@123456 | PM |
| engineer@ekos.com | Test@123456 | ENGINEER |

## 🔄 Real-Time Features

### WebSocket Events

The system uses Socket.io for real-time collaboration:

#### 1. **User Presence**
```typescript
// Server broadcasts online users
event: 'users:online'
data: { count: 3, users: [...] }
```

#### 2. **Cursor Tracking**
```typescript
// Client sends when editing a record
emit('cursor:start', { rowId: '123', tableName: 'Project' })
emit('cursor:end', { rowId: '123', tableName: 'Project' })

// Server broadcasts to other clients
event: 'cursor:active' / 'cursor:inactive'
```

#### 3. **Live Data Updates**
```typescript
// Server broadcasts data changes
event: 'data:updated'
data: { table: 'Project', action: 'UPDATE', recordId: '123', newValue: {...} }
```

## 📡 API Endpoints

### Authentication
- `POST /auth/login` - Login
- `POST /auth/register` - Register new user

### Projects
- `GET /projects` - List projects (paginated)
- `POST /projects` - Create project
- `GET /projects/:id` - Get project details
- `PATCH /projects/:id` - Update project
- `DELETE /projects/:id` - Delete project

### Phases
- `GET /projects/:projectId/phases` - List phases
- `POST /projects/:projectId/phases` - Create phase
- `PATCH /projects/:projectId/phases/:phaseId` - Update phase
- `DELETE /projects/:projectId/phases/:phaseId` - Delete phase

### Tests
- `GET /projects/:projectId/tests` - List tests
- `POST /projects/:projectId/tests` - Create test
- `PATCH /projects/:projectId/tests/:testId` - Update test
- `DELETE /projects/:projectId/tests/:testId` - Delete test

### Audit Logs
- `GET /audit-logs` - List all audit logs
- `GET /audit-logs/record/:recordId` - Get audit history for a record

### Users
- `GET /users` - List users
- `GET /users/active` - Get currently active users

## 🛠️ Development

### Project Structure

```
ekos-rnd-system/
├── apps/
│   ├── backend/              # NestJS API
│   │   ├── src/
│   │   │   ├── auth/         # JWT authentication
│   │   │   ├── projects/     # Project CRUD
│   │   │   ├── phases/       # Phase CRUD
│   │   │   ├── tests/        # Test CRUD
│   │   │   ├── users/        # User management
│   │   │   ├── audit/        # Audit trail
│   │   │   ├── gateway/      # WebSocket gateway
│   │   │   └── common/       # Shared filters, guards
│   │   ├── prisma/           # Database schema
│   │   └── package.json
│   │
│   └── frontend/             # Next.js App
│       ├── src/
│       │   ├── app/          # Pages and routes
│       │   ├── components/   # React components
│       │   ├── hooks/        # Custom hooks
│       │   ├── store/        # Zustand state
│       │   └── lib/          # Utilities
│       └── package.json
│
├── packages/
│   └── shared/               # Shared types & constants
│       └── src/
│           └── index.ts      # Enums, DTOs, types
│
├── docker-compose.yml        # Docker setup
├── .env.example              # Environment template
└── package.json              # Workspace root
```

### Building for Production

```bash
# Build backend
cd apps/backend
npm run build

# Build frontend
cd apps/frontend
npm run build

# Build with Docker
docker-compose build
```

### Running Tests

```bash
# Backend tests
cd apps/backend
npm run test

# Frontend tests (when configured)
cd apps/frontend
npm run test
```

## 🐛 Troubleshooting

### PostgreSQL Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
**Solution**: Ensure PostgreSQL is running
```bash
# Windows Services
net start PostgreSQL-x64-16

# Or use Docker
docker-compose up postgres
```

### Redis Connection Error
```
Error: Redis connection failed
```
**Solution**: Start Redis
```bash
# Windows
redis-server

# Or use Docker
docker-compose up redis
```

### Port Already in Use
```
Error: EADDRINUSE: address already in use :::3000
```
**Solution**: Kill process or use different port
```bash
# Windows - Find and kill process on port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or change PORT in .env.local
```

### Node Modules Issues
```bash
# Clear and reinstall
rm -r node_modules package-lock.json
npm install
```

## 📚 Documentation

- [API Documentation](./API.md) (to be created)
- [Architecture Guide](./ARCHITECTURE.md) (to be created)
- [Contributing Guidelines](./CONTRIBUTING.md) (to be created)

## 📝 License

MIT - See LICENSE file for details

## 🤝 Support

For issues, feature requests, or questions:
- Check existing issues
- Create a new issue with detailed description
- Include error logs and reproduction steps

## 🎉 Getting Started Checklist

- [ ] Install Node.js and npm
- [ ] Install PostgreSQL and Redis (or use Docker)
- [ ] Clone/download project
- [ ] Run `npm install`
- [ ] Setup `.env.local`
- [ ] Run database migrations: `npx prisma migrate dev`
- [ ] Seed database: `npx prisma db seed`
- [ ] Start backend: `npm run dev` (in apps/backend)
- [ ] Start frontend: `npm run dev` (in apps/frontend)
- [ ] Login at http://localhost:3001
- [ ] Explore the application!

---

**Happy coding! 🚀**
