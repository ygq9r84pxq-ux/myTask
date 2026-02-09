# Design Log 002: Core Data Schema

## Background
The application requires a structured data model to manage Workspaces, Projects, and Tasks, mirroring the hierarchy found in Monday.com.

## Problem
We need to define the database schema to support the following relationships:
- A Workspace contains multiple Projects.
- A Project contains multiple Tasks.
- Tasks have statuses, priorities, and assignments.

## Design
### Entity Relationship Diagram (Mermaid)
```mermaid
erDiagram
    WORKSPACE ||--|{ PROJECT : contains
    PROJECT ||--|{ TASK : contains
    
    WORKSPACE {
        uuid id
        string name
        string color
        timestamp created_at
    }
    
    PROJECT {
        uuid id
        uuid workspace_id
        string name
        string description
        timestamp created_at
    }
    
    TASK {
        uuid id
        uuid project_id
        string name
        string status
        string priority
        date due_date
        timestamp created_at
        timestamp updated_at
    }
```

### Schema Definition (Drizzle)
We will use UUIDs for primary keys to ensure uniqueness and security.

#### Tables
1.  **workspaces**
    - `id`: uuid (PK)
    - `name`: text (not null)
    - `color`: text (default: '#000000')
    - `created_at`: timestamp

2.  **projects**
    - `id`: uuid (PK)
    - `workspace_id`: uuid (FK -> workspaces.id)
    - `name`: text
    - `description`: text
    - `created_at`: timestamp

3.  **tasks**
    - `id`: uuid (PK)
    - `project_id`: uuid (FK -> projects.id)
    - `name`: text
    - `status`: text (enum: 'todo', 'in_progress', 'done', 'stuck') - *Note: Stored as text for flexibility, validated in app*
    - `priority`: text (enum: 'low', 'medium', 'high')
    - `due_date`: timestamp
    - `created_at`: timestamp
    - `updated_at`: timestamp

## Implementation Plan
1.  **Dependencies**: Install `drizzle-orm` and `postgres`.
2.  **Config**: Create `drizzle.config.ts`.
3.  **Schema File**: Create `server/src/db/schema.ts` defining the tables.
4.  **Migration**: Generate and run migrations using `drizzle-kit`.

## Implementation Results
✅ **Completed Successfully**
- Schema defined in `server/src/db/schema.ts` with all three tables
- Drizzle configuration created with connection to Postgres
- Migrations generated: `drizzle/0000_zippy_sentry.sql`
- Tables created in database using `drizzle-kit push`
- Database connection module created at `server/src/db/index.ts`
- Full CRUD API routes implemented for all entities (workspaces, projects, tasks)

**Deviations**: 
- Added full REST API implementation (not in original design log - should have created separate design log for API)
- Used `drizzle-kit push` instead of `migrate` for faster development iteration
