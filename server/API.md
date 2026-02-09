# myTask App API Documentation

A RESTful API for managing workspaces, projects, and tasks.

## Base URL

```
http://localhost:3000/api
```

## Endpoints

### Workspaces

#### Get All Workspaces
```http
GET /workspaces
```

**Response:**
```json
[
  {
    "id": "uuid",
    "name": "Marketing Team",
    "color": "#FF6B6B",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]
```

#### Create Workspace
```http
POST /workspaces
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "Marketing Team",
  "color": "#FF6B6B"
}
```

**Response:**
```json
{
  "id": "uuid",
  "name": "Marketing Team",
  "color": "#FF6B6B",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

---

### Projects

#### Get All Projects
```http
GET /projects
```

**Query Parameters:**
- `workspaceId` (optional): Filter projects by workspace

**Response:**
```json
[
  {
    "id": "uuid",
    "workspaceId": "workspace-uuid",
    "name": "Q1 Campaign",
    "description": "Social media campaign for Q1",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]
```

#### Create Project
```http
POST /projects
Content-Type: application/json
```

**Request Body:**
```json
{
  "workspaceId": "workspace-uuid",
  "name": "Q1 Campaign",
  "description": "Social media campaign for Q1"
}
```

**Response:**
```json
{
  "id": "uuid",
  "workspaceId": "workspace-uuid",
  "name": "Q1 Campaign",
  "description": "Social media campaign for Q1",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

---

### Tasks

#### Get All Tasks
```http
GET /tasks
```

**Query Parameters:**
- `projectId` (optional): Filter tasks by project

**Response:**
```json
[
  {
    "id": "uuid",
    "projectId": "project-uuid",
    "name": "Design homepage mockup",
    "status": "in_progress",
    "priority": "high",
    "order": 0,
    "dueDate": "2024-01-15T00:00:00.000Z",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
]
```

#### Create Task
```http
POST /tasks
Content-Type: application/json
```

**Request Body:**
```json
{
  "projectId": "project-uuid",
  "name": "Design homepage mockup",
  "status": "todo",
  "priority": "medium",
  "dueDate": "2024-01-15T00:00:00.000Z"
}
```

**Response:**
```json
{
  "id": "uuid",
  "projectId": "project-uuid",
  "name": "Design homepage mockup",
  "status": "todo",
  "priority": "medium",
  "order": 0,
  "dueDate": "2024-01-15T00:00:00.000Z",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

#### Update Task
```http
PATCH /tasks/:id
Content-Type: application/json
```

**Request Body (all fields optional):**
```json
{
  "name": "Updated task name",
  "status": "done",
  "priority": "high",
  "order": 5,
  "dueDate": "2024-01-20T00:00:00.000Z"
}
```

**Response:**
```json
{
  "id": "uuid",
  "projectId": "project-uuid",
  "name": "Updated task name",
  "status": "done",
  "priority": "high",
  "order": 5,
  "dueDate": "2024-01-20T00:00:00.000Z",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-05T00:00:00.000Z"
}
```

---

## Data Models

### Workspace
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | UUID | Auto | Unique identifier |
| name | String | Yes | Workspace name |
| color | String | No | Hex color code (default: #000000) |
| createdAt | DateTime | Auto | Creation timestamp |

### Project
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | UUID | Auto | Unique identifier |
| workspaceId | UUID | Yes | Parent workspace ID |
| name | String | Yes | Project name |
| description | String | No | Project description |
| createdAt | DateTime | Auto | Creation timestamp |

### Task
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | UUID | Auto | Unique identifier |
| projectId | UUID | Yes | Parent project ID |
| name | String | Yes | Task name |
| status | Enum | No | One of: todo, in_progress, done, stuck (default: todo) |
| priority | Enum | No | One of: low, medium, high (default: medium) |
| order | Integer | No | Sort order (default: 0) |
| dueDate | DateTime | No | Task due date |
| createdAt | DateTime | Auto | Creation timestamp |
| updatedAt | DateTime | Auto | Last update timestamp |

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "error": "Validation error message"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error"
}
```

---

## CORS

CORS is enabled for all origins in development mode. Configure appropriately for production.

## Tech Stack

- **Framework**: Hono (Node.js)
- **Database**: PostgreSQL 18
- **ORM**: Drizzle ORM
- **Runtime**: Node.js with tsx
