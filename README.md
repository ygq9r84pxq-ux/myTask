# myTask

A project and task management web application inspired by Monday.com. Built with React, Hono, and PostgreSQL.

![myTask UI](UI_Screenshot.png)

**Project status: Prototype / Local Development Only**

This is a single-user development prototype. It has no authentication, no access control, and no production hardening. See [Security Considerations](#security-considerations) and [Before Production](#before-production) for what would need to change.

## Features

- **Workspaces** — top-level containers with color coding
- **Projects** — organized within workspaces
- **Sections** — group tasks within a project, reorderable via drag-and-drop
- **Tasks** — status tracking (To Do, In Progress, Done, Stuck), priority levels, due dates, inline editing
- **Custom columns** — configurable per section (text, number, date, dropdown), resizable
- **Drag-and-drop** — reorder tasks and sections
- **Filtering and sorting** — client-side, by status/priority/date
- **Settings** — app-level settings with logo customization

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, TypeScript, Vite 6, Tailwind CSS, TanStack Query, React Hook Form + Zod, Radix UI, dnd-kit |
| Backend | Hono (Node.js), TypeScript |
| Database | PostgreSQL 18 (containerized) |
| ORM | Drizzle ORM |
| Container runtime | Podman |

## Prerequisites

- Node.js 20+ and npm
- [Podman](https://podman.io/) (used instead of Docker)

## Installation

1. **Clone the repository**

```bash
git clone <repository-url>
cd thursday-app
```

2. **Install all dependencies** (root, client, and server)

```bash
npm run install:all
```

3. **Start the PostgreSQL container**

```bash
./scripts/start_db.sh
```

This creates and starts a Podman container named `mytask-postgres` running PostgreSQL 18 on port 5432. If the container already exists it will just start it.

4. **Configure environment**

Create `server/.env`:

```env
DATABASE_URL=postgres://postgres:password@localhost:5432/mytask_db
PORT=3000
```

5. **Push the schema to the database**

```bash
cd server && npx drizzle-kit push
```

6. **Start the dev servers** (from the project root)

```bash
npm run dev
```

This starts both:
- Frontend at `http://localhost:5173` (Vite dev server with HMR)
- Backend API at `http://localhost:3000`

## Project Structure

```
thursday-app/
├── client/                 # React frontend (Vite)
│   ├── src/
│   │   ├── api/            # API client functions
│   │   └── components/     # React components
│   ├── tailwind.config.js
│   └── vite.config.ts
├── server/                 # Hono backend
│   ├── src/
│   │   ├── db/             # Schema & connection (schema.ts, index.ts)
│   │   ├── routes/         # REST route handlers
│   │   └── index.ts        # Server entry point
│   ├── drizzle/            # Generated migrations
│   ├── drizzle.config.ts
│   ├── .env                # DB connection (not committed)
│   └── API.md              # Full REST API docs
├── scripts/
│   ├── start_db.sh         # Create/start Postgres container
│   └── install_podman.sh   # Podman install helper
├── design-log/             # Design decision records
└── .gitignore
```

## API

Full endpoint documentation is in [server/API.md](server/API.md).

Summary of routes:

| Route | Methods | Purpose |
|-------|---------|---------|
| `/api/workspaces` | GET, POST | Workspace CRUD |
| `/api/projects` | GET, POST | Project CRUD |
| `/api/tasks` | GET, POST, PATCH, DELETE | Task CRUD + reorder |
| `/api/sections` | GET, POST, PATCH, DELETE | Section CRUD + reorder |
| `/api/section-columns` | GET, POST, PATCH, DELETE | Column configuration |
| `/api/settings` | GET, PUT | App settings |

## Database Management

```bash
cd server

# Push schema changes directly (dev workflow)
npx drizzle-kit push

# Generate a migration file instead
npx drizzle-kit generate

# Browse data in Drizzle Studio
npx drizzle-kit studio
```

## Security Considerations

This application is a local development prototype. The following security issues exist by design and **must be addressed before any networked or multi-user deployment**:

- **No authentication or authorization** — all API endpoints are open; anyone who can reach the server can read and modify all data
- **CORS allows all origins** — `cors()` is called with no restrictions
- **Database credentials are hardcoded defaults** — `postgres` / `password` on localhost
- **No HTTPS** — all traffic is plaintext
- **No input sanitization beyond Zod schema validation** — user-supplied strings are stored and returned as-is; no XSS protection on the API layer (the React frontend escapes output by default, but raw API consumers would not benefit from this)
- **No rate limiting** — the API has no throttling or abuse prevention
- **No CSRF protection** — not applicable in the current single-user setup but required for any session-based auth
- **UUID primary keys** — not sequential, which prevents enumeration, but this is not a substitute for access control

## Before Production

The following would need to be implemented before this application could be considered for any kind of production use:

### Must have

- [ ] **Authentication** — user accounts with secure password hashing or OAuth integration
- [ ] **Authorization** — per-workspace and per-project access control; API middleware that enforces permissions
- [ ] **HTTPS** — TLS termination via reverse proxy (nginx, Caddy) or platform-level (cloud load balancer)
- [ ] **CORS lockdown** — restrict allowed origins to the actual frontend domain
- [ ] **Environment-based configuration** — secrets managed via environment variables or a vault, never committed
- [ ] **Database credentials** — unique, strong passwords; connection via SSL; consider connection pooling
- [ ] **Input validation hardening** — server-side length limits, sanitization of stored HTML/markdown if any
- [ ] **Rate limiting** — per-IP or per-user request throttling
- [ ] **Error handling** — never expose stack traces or internal details in API responses
- [ ] **Logging and monitoring** — structured request/error logging, health check endpoints

### Should have

- [ ] **Automated tests** — unit tests for business logic, integration tests for API routes, E2E tests for critical flows (none exist currently)
- [ ] **CI/CD pipeline** — automated linting, type checking, testing, and deployment
- [ ] **Database migrations strategy** — use generated migration files (not `drizzle-kit push`) for reproducible deployments
- [ ] **Frontend production build** — `npm run build` in `client/`, served via CDN or static file server; API proxied separately
- [ ] **Backup and recovery** — automated PostgreSQL backups and tested restore procedures
- [ ] **Cascade deletes** — currently foreign keys do not specify `ON DELETE` behavior; deleting a workspace does not clean up its projects/tasks
- [ ] **Pagination** — API endpoints return all records; needs cursor or offset pagination for scale

### Nice to have

- [ ] **Multi-user collaboration** — real-time updates (WebSockets or SSE), user presence
- [ ] **Audit trail** — track who changed what and when
- [ ] **File attachments** — object storage integration
- [ ] **Search** — full-text search across tasks and projects
- [ ] **Containerized deployment** — Dockerfile for the app itself, docker-compose or Podman pod for full stack

## Design Decisions

Detailed design logs documenting architecture decisions, trade-offs, and implementation results are in the [`design-log/`](design-log/) directory. See [design-log/README.md](design-log/README.md) for a summary.

## License

MIT
