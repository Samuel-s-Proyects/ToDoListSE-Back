# Engineering Principles

## DRY — Don't Repeat Yourself

| Pattern | Implementation |
|---------|---------------|
| Validation pipeline | `validateSchema()` — one function for all Zod validation across all modules |
| Error creation | `AppError` factory methods — no scattered `new Error()` with manual status codes |
| Error handling | `errorHandlerMiddleware` — one centralized handler for all errors |
| Repository pattern | Same interface contract (`findById`, `create`, `update`, `delete`) across modules |
| Mapper pattern | Consistent `toDomain(id, data)` / `toPersistence(entity)` in every module |
| Auth middleware | Single `authMiddleware` applied to all protected routes via routing config |
| API key middleware | Single `apiKeyMiddleware` applied globally in middleware chain |

## KISS — Keep It Simple

| Decision | Simpler Alternative Chosen Over |
|----------|---------------------------------|
| Single `api` function | Multiple Firebase Functions (one per endpoint) |
| `BehaviorSubject` + sessionStorage | Complex token management with refresh tokens |
| Client-side search filter | External search engine (Algolia, Elasticsearch) |
| `FieldValue.increment(1)` | Custom versioning middleware or event system |
| `JSON.stringify` for Redis cache | Binary serialization (protobuf, msgpack) |
| Document ID as cursor | Encoded opaque cursor with encrypted metadata |
| Firebase logger | Winston/Bunyan/Pino with custom transports |

## YAGNI — You Aren't Gonna Need It

| Not Implemented | Why |
|-----------------|-----|
| Refresh tokens | Session expires with tab close; 24h TTL sufficient |
| Domain events | No event-driven architecture needed |
| Message queues | No async processing required |
| Value objects | Primitive types sufficient for this scope |
| Aggregate roots | Each entity is its own simple aggregate |
| CQRS | Single data model handles reads and writes |
| Rate limiting | Firebase Functions has built-in scaling |
| API versioning | Single version, no backward compat needed |
| Audit log collection | `updatedBy` + `createdAt` + `updatedAt` sufficient |

## Strong TypeScript Usage

| Where | How |
|-------|-----|
| `strict: true` | Strict null checks, no implicit any |
| Zod schema inference | `z.infer<typeof schema>` for DTO types |
| `AuthenticatedRequest` | Typed middleware chain with `userId`, `traceId` |
| `AppError` class | Typed error codes, status codes, details |
| Repository interfaces | Typed contracts for all data operations |
| `PaginatedResponse<T>` | Generic paginated response type |
| Entity interfaces | `Task`, `User`, `Category` with all fields typed |

## Modularity by Feature

```
modules/auth/          → Login + register logic
modules/users/         → User entity + persistence
modules/tasks/         → Task CRUD + pagination + versioning
modules/categories/    → Category CRUD + caching
```

- Each module is self-contained with its own layers
- No circular dependencies between modules
- Auth depends on Users (for user lookup) — only intentional cross-module dependency
- Adding a new module doesn't touch existing code

## Clean Architecture / Hexagonal

```
Domain (center)         ← Knows nothing about outside
  ↑ implements
Infrastructure          ← Knows domain interfaces
  ↑ uses
Application             ← Orchestrates with use cases
  ↑ calls
Presentation            ← HTTP adapter
```

- Repository interfaces live in `domain/` — infrastructure implements them
- Use cases live in `application/` — they call domain interfaces, not Firestore directly
- Controllers live in `presentation/` — they call use cases, not repositories
- Mappers live in `infrastructure/` — they convert between Firestore format and domain

## Thin Controllers

Controllers do three things only:

```typescript
// 1. Validate input
const dto = validateSchema(createTaskSchema, req.body);

// 2. Call use case
const task = await createTaskUseCase.execute(userId, dto);

// 3. Send response
res.status(201).json(task);
```

No business logic, no Firestore calls, no data transformation in controllers.

## Use Cases as Business Logic Center

```typescript
class UpdateTaskUseCase {
  async execute(userId: string, taskId: string, dto: UpdateTaskDto): Promise<Task> {
    const task = await this.taskRepository.findById(taskId);
    if (!task) throw AppError.notFound(ErrorCode.TASK_NOT_FOUND, "Task not found");
    if (task.userId !== userId) throw AppError.forbidden("Not allowed");
    return this.taskRepository.update(taskId, dto, dto.version);
  }
}
```

- Ownership verification
- Business rules (version check delegated to repository transaction)
- Orchestration of repository calls
- No HTTP knowledge, no import of Express types

## Repositories as Ports

```typescript
// Domain — port (interface)
interface TaskRepository {
  list(params: TaskListParams): Promise<TaskListResult>;
  findById(id: string): Promise<Task | null>;
  create(task: Omit<...>): Promise<Task>;
  update(id: string, data: Partial<...>, expectedVersion: number): Promise<Task>;
  softDelete(id: string): Promise<void>;
}

// Infrastructure — adapter (implementation)
class FirestoreTaskRepository implements TaskRepository { ... }
```

- Use cases depend on interface, not Firestore
- Tests mock the interface
- Could swap Firestore for any other database

## Error Normalization

All errors go through `errorHandlerMiddleware`:

```
Known errors (AppError):  → { code, message, details, traceId } with correct status
Unknown errors:           → 500 { code: "INTERNAL_ERROR", message: "An unexpected error occurred" }
```

- No sensitive information in error responses
- `code` is stable contract for frontend
- `traceId` enables debugging without exposing stack traces

## HTTP Semantics

| Status | Meaning | Used For |
|--------|---------|----------|
| 200 | OK | Reads, updates |
| 201 | Created | POST that creates a resource |
| 204 | No Content | DELETE (no body) |
| 400 | Bad Request | Validation failures |
| 401 | Unauthorized | Missing/invalid JWT or API key |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Version mismatch, duplicate email |
| 500 | Server Error | Unhandled exceptions |

## Efficient Queries

- All queries filtered by `userId` (never full collection scans)
- `deletedAt == null` filter excludes soft-deleted items
- `limit + 1` pattern detects next page without count query
- Firestore `startAfter()` for O(1) cursor pagination

## Intentional Indexes

4 composite indexes in `firestore.indexes.json` — each one supports a real query:

| Index | Supports |
|-------|----------|
| `userId + deletedAt + createdAt` | Base task list |
| `userId + deletedAt + completed + createdAt` | Filter by status |
| `userId + deletedAt + categoryId + createdAt` | Filter by category |
| `userId + name` | Category list sorted |

No over-indexing. Each index exists because a production query needs it.

## try/catch Discipline

- **Boundaries only**: try/catch in middleware (error handler), cache decorator (Redis fallback)
- **Not everywhere**: Use cases throw errors, controllers throw errors — `errorHandlerMiddleware` catches all
- **Typed errors**: `AppError` for business errors, caught and handled specifically
- **Untyped errors**: Caught by error handler, logged with stack, returned as 500

## Meaningful Testing

- 88 tests covering use cases, DTOs, cache, validation, error hierarchy
- Tests focus on behavior, not implementation details
- Repositories mocked — tests don't need Firestore
- No test for testing's sake — each test verifies meaningful behavior

## Secure Secrets

| Secret | Storage | Access |
|--------|---------|--------|
| JWT_SECRET | Firebase params / `.env` file | `getEnvironment().jwtSecret` |
| API_KEY | Firebase params / `.env` file | `getEnvironment().apiKey` |
| REDIS_URL | Firebase params / `.env` file | `getEnvironment().redisUrl` |

- Never hardcoded in source code
- Defaults only for local development
- `.env` files gitignored
- Production values in Firebase config
