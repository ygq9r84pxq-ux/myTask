# Design Log 001: Project Foundation & Infrastructure

## Background
We are initiating "Thursday App", a project management application inspired by Monday.com. The goal is to have a modern, high-performance web application with a rich UI and a robust backend.

## Problem
We need to establish the foundational architecture, including the directory structure, database infrastructure, and application frameworks, to support the future development of tasks, projects, and workspaces.

## Questions and Answers
**Q: Why Podman over Docker?**
A: User requirement. Podman provides a daemonless container experience, often more secure and lightweight.

**Q: Why Hono over Express?**
A: Hono is chosen for its performance, modern standards (Web Standards API), and first-class TypeScript support, which aligns with the usage of Vite and Drizzle.

**Q: Why Postgres?**
A: Structured data (tasks, projects) requires a relational model with foreign keys and ACID compliance, which Vector DBs (Chroma) lack.

## Design
### Architecture
- **Monorepo Structure**:
    - `/client`: React + Vite (Frontend)
    - `/server`: Node.js + Hono (Backend)
    - `/scripts`: Infrastructure automation
- **Database**: Postgres 18 running in a Podman container.
- **ORM**: Drizzle ORM for type-safe database interactions.

### Infrastructure
- `scripts/install_podman.sh`: Automates Podman installation on Linux.
- `scripts/start_db.sh`: Manages the Postgres container life-cycle.

## Implementation Plan
1.  **Infrastructure**: Write and test shell scripts for Podman and Postgres. (Partially Complete)
2.  **Scaffolding**: Initialize `client` (Vite) and `server` (Hono).
3.  **Configuration**: Setup `tsconfig`, `package.json` workspaces/scripts.

## Examples
### Connection String
`postgres://postgres:password@localhost:5432/thursday_db`

### Directory Layout
```
/thursday-app
├── .cursor/
├── client/ (Vite)
├── server/ (Hono)
├── scripts/
│   ├── install_podman.sh
│   └── start_db.sh
├── design-log/
│   └── 001-foundation-setup.md
└── package.json
```

## Trade-offs
- **Monorepo vs Polyrepo**: Monorepo chosen for easier code sharing (types) and unified dependency management, though it adds slight tooling complexity.
- **Podman**: Less common than Docker in some dev tools, but standard compliant.

## Implementation Results
✅ **Completed Successfully**
- Infrastructure scripts created and tested (`install_podman.sh`, `start_db.sh`)
- Podman installed (v3.4.4)
- Postgres 18 container running on port 5432
- Client initialized with Vite + React + TypeScript
- Server initialized with Hono + TypeScript + Drizzle ORM
- Root package.json with concurrent dev scripts

**Deviations**: None - implementation followed design exactly.
