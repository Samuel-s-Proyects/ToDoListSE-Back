# Features

## Auth Module

**Path**: `modules/auth/`  
**Layers**: Application + Presentation (no domain propio — usa Users domain)

### Purpose

Maneja autenticación de usuarios: login y registro. Emite JWT tokens.

### Endpoints

| Method | Path | Auth | Response |
|--------|------|------|----------|
| `POST` | `/auth/login` | API key | `200 { token, user: { id, email, name } }` |
| `POST` | `/auth/register` | API key | `201 { token, user: { id, email, name } }` |

### DTOs

```typescript
loginSchema:
  email: z.string().email().trim().toLowerCase()

createUserSchema:
  email: z.string().email().trim().toLowerCase()
  name: z.string().min(1).max(100).trim()
```

### Use Cases

**LoginUseCase**:
1. Find user by email → `UserRepository.findByEmail(email)`
2. Not found → `throw AppError.notFound(USER_NOT_FOUND, "User not found")`
3. Sign JWT → `signToken({ userId, email })`
4. Return `{ token, user }`

**RegisterUseCase**:
1. Check email exists → `UserRepository.findByEmail(email)`
2. Already exists → `throw AppError.conflict("User already exists")` with code `USER_ALREADY_EXISTS`
3. Create user → `UserRepository.create({ email, name })`
4. Sign JWT
5. Return `{ token, user }`

### Frontend Relationship

- Login page envía email → si `USER_NOT_FOUND` → abre diálogo de crear cuenta
- Register envía email + name → si `USER_ALREADY_EXISTS` → muestra error
- JWT se almacena en sessionStorage
- `code` drives UX behavior, not `message`

---

## Users Module

**Path**: `modules/users/`  
**Layers**: Domain + Infrastructure (no presentation ni application propios)

### Purpose

Define la entidad User y su persistencia. Consumido por el módulo Auth.

### Entity

```typescript
interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### Repository Interface

```typescript
interface UserRepository {
  findByEmail(email: string): Promise<User | null>;
  create(user: Omit<User, "id" | "createdAt" | "updatedAt">): Promise<User>;
}
```

### Implementation

`FirestoreUserRepository`:
- Collection: `users`
- `findByEmail`: `where("email", "==", email).limit(1)`
- `create`: Sets `createdAt`/`updatedAt`, maps via `UserMapper`
- Email normalizado (lowercase, trimmed) antes de query

### Decision: Separate from Auth

Users es módulo separado porque define un dominio (entidad + persistencia) que podría ser consumido por otros módulos en el futuro. Auth contiene solo la lógica de autenticación.

---

## Tasks Module

**Path**: `modules/tasks/`  
**Layers**: All four (Presentation, Application, Domain, Infrastructure)

### Purpose

CRUD completo de tareas con filtros, búsqueda, paginación cursor-based, versionado optimista, y soft delete.

### Endpoints

| Method | Path | Auth | Response |
|--------|------|------|----------|
| `GET` | `/tasks` | JWT | `200 { items, pageInfo }` |
| `GET` | `/tasks/:id` | JWT | `200 Task` |
| `POST` | `/tasks` | JWT | `201 Task` |
| `PUT` | `/tasks/:id` | JWT | `200 Task` |
| `PATCH` | `/tasks/:id/toggle` | JWT | `200 Task` |
| `DELETE` | `/tasks/:id` | JWT | `204` |

### Entity

```typescript
interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  categoryId: string | null;
  userId: string;
  version: number;
  createdAt: Date;
  updatedAt: Date;
  updatedBy: string;
  deletedAt: Date | null;
}
```

### DTOs (6 Zod schemas)

| Schema | Required Fields | Optional Fields |
|--------|----------------|----------------|
| `createTaskSchema` | `title (1-200)` | `description (max 1000), categoryId` |
| `updateTaskSchema` | `version` | `title, description, categoryId, completed` |
| `toggleTaskSchema` | `version` | — |
| `listTasksSchema` | — | `limit (1-100, def 20), cursor, categoryId, completed, search (max 100)` |

### Use Cases

| Use Case | Key Logic |
|----------|-----------|
| `CreateTaskUseCase` | Sets version=1, completed=false, calls repo.create() |
| `GetTaskUseCase` | Finds by ID, verifies ownership (userId match) |
| `UpdateTaskUseCase` | Verifies ownership, repo.update() with version check (transaction) |
| `ListTasksUseCase` | Passes filters to repo, returns PaginatedResponse |
| `ToggleTaskUseCase` | Verifies ownership, flips completed, repo.update() with version |
| `DeleteTaskUseCase` | Verifies ownership, repo.softDelete() |

### Key Decisions

- **Soft delete**: `deletedAt` field instead of hard delete. Allows recovery and audit
- **Version field**: Optimistic locking via Firestore transaction
- **Ownership check**: Every operation verifies `task.userId === req.userId`
- **Search**: Client-side `title.toLowerCase().includes(search)` post-query
- **Pagination**: Cursor-based using Firestore `startAfter()`

---

## Categories Module

**Path**: `modules/categories/`  
**Layers**: All four (Presentation, Application, Domain, Infrastructure)

### Purpose

CRUD de categorías para organizar tareas. Enhancement aprobado sobre el challenge base. Incluye capa de cache Redis.

### Endpoints

| Method | Path | Auth | Response |
|--------|------|------|----------|
| `GET` | `/categories` | JWT | `200 Category[]` |
| `POST` | `/categories` | JWT | `201 Category` |
| `PUT` | `/categories/:id` | JWT | `200 Category` |
| `DELETE` | `/categories/:id` | JWT | `204` |

### Entity

```typescript
interface Category {
  id: string;
  name: string;
  color: string;    // #RRGGBB
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### DTOs

```typescript
createCategorySchema:
  name: z.string().min(1).max(50)
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/)

updateCategorySchema:
  name: z.string().min(1).max(50).optional()
  color: z.string().regex(...).optional()
```

### Repository Stack

```
CachedCategoryRepository (decorator)
  → Redis cache-aside (TTL 5min)
  → FirestoreCategoryRepository (delegate)
    → Firestore "categories" collection
```

### Use Cases

| Use Case | Key Logic |
|----------|-----------|
| `ListCategoriesUseCase` | Calls repo.findAllByUser() (cached) |
| `CreateCategoryUseCase` | Calls repo.create() (invalidates cache) |
| `UpdateCategoryUseCase` | Verifies ownership, repo.update() (invalidates cache) |
| `DeleteCategoryUseCase` | Verifies ownership, repo.delete() (invalidates cache) |

### Key Decisions

- **No pagination**: Categories per-user are few enough to return all at once
- **No versioning**: Categories change infrequently, no concurrency concerns
- **Hard delete**: Unlike tasks, categories are hard-deleted (no soft delete)
- **Cache**: Redis cache-aside with 5min TTL, graceful fallback to Firestore
- **No cascade**: Deleting a category doesn't update tasks — `categoryId` remains as orphan reference
