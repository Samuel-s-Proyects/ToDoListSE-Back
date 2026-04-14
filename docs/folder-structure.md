# Folder Structure

## Full Tree

```
functions/src/
├── index.ts                                    # Firebase Function entry (onRequest)
├── app/
│   ├── app.ts                                  # Express app creation + middleware chain
│   └── routes.ts                               # Module route registration
├── config/
│   ├── index.ts                                # Re-exports
│   ├── environment.ts                          # Firebase params → Environment singleton
│   ├── firestore.ts                            # Firestore client singleton
│   └── redis.ts                                # Redis client (optional, graceful fallback)
├── shared/
│   ├── auth/
│   │   ├── index.ts
│   │   └── jwt.ts                              # signToken(), verifyToken()
│   ├── errors/
│   │   ├── index.ts
│   │   ├── app-error.ts                        # AppError class + factory methods
│   │   └── error-codes.ts                      # ErrorCode enum
│   ├── logger/
│   │   ├── index.ts
│   │   └── logger.ts                           # Firebase logger wrapper
│   ├── middleware/
│   │   ├── index.ts
│   │   ├── correlation-id.middleware.ts         # Trace ID (UUID v4)
│   │   ├── api-key.middleware.ts                # x-api-key validation
│   │   ├── auth.middleware.ts                   # JWT Bearer validation
│   │   └── error-handler.middleware.ts          # AppError → NormalizedError
│   ├── types/
│   │   ├── index.ts
│   │   ├── api-contracts.ts                    # NormalizedError, PageInfo, PaginatedResponse
│   │   └── request.ts                          # AuthenticatedRequest
│   ├── utils/
│   │   ├── index.ts
│   │   └── string.utils.ts                     # normalizeEmail()
│   └── validation/
│       ├── index.ts
│       ├── validate.ts                          # validateSchema() with Zod → AppError
│       └── validate.spec.ts
└── modules/
    ├── auth/
    │   ├── application/
    │   │   ├── dto/
    │   │   │   ├── auth.dto.ts                  # loginSchema, createUserSchema
    │   │   │   ├── auth.dto.spec.ts
    │   │   │   └── auth-result.dto.ts           # AuthResult interface
    │   │   └── use-cases/
    │   │       ├── login.use-case.ts
    │   │       ├── login.use-case.spec.ts
    │   │       ├── register.use-case.ts
    │   │       └── register.use-case.spec.ts
    │   └── presentation/
    │       ├── controllers/
    │       │   └── auth.controller.ts
    │       └── routes/
    │           └── auth.routes.ts
    ├── users/
    │   ├── domain/
    │   │   ├── entities/
    │   │   │   └── user.entity.ts               # User interface
    │   │   └── repositories/
    │   │       └── user.repository.ts            # UserRepository interface
    │   └── infrastructure/
    │       ├── mappers/
    │       │   └── user.mapper.ts
    │       └── repositories/
    │           └── firestore-user.repository.ts
    ├── tasks/
    │   ├── application/
    │   │   ├── dto/
    │   │   │   ├── task.dto.ts                   # 6 Zod schemas
    │   │   │   └── task.dto.spec.ts
    │   │   └── use-cases/
    │   │       ├── create-task.use-case.ts
    │   │       ├── create-task.use-case.spec.ts
    │   │       ├── get-task.use-case.ts
    │   │       ├── update-task.use-case.ts
    │   │       ├── update-task.use-case.spec.ts
    │   │       ├── list-tasks.use-case.ts
    │   │       ├── list-tasks.use-case.spec.ts
    │   │       ├── toggle-task.use-case.ts
    │   │       ├── toggle-task.use-case.spec.ts
    │   │       ├── delete-task.use-case.ts
    │   │       └── delete-task.use-case.spec.ts
    │   ├── domain/
    │   │   ├── entities/
    │   │   │   └── task.entity.ts                # Task with version + soft delete
    │   │   └── repositories/
    │   │       └── task.repository.ts            # TaskRepository + TaskListParams/Result
    │   ├── infrastructure/
    │   │   ├── mappers/
    │   │   │   └── task.mapper.ts
    │   │   └── repositories/
    │   │       └── firestore-task.repository.ts  # Transactional update
    │   └── presentation/
    │       ├── controllers/
    │       │   └── tasks.controller.ts
    │       └── routes/
    │           └── tasks.routes.ts
    └── categories/
        ├── application/
        │   ├── dto/
        │   │   ├── category.dto.ts
        │   │   └── category.dto.spec.ts
        │   └── use-cases/
        │       ├── create-category.use-case.ts
        │       ├── create-category.use-case.spec.ts
        │       ├── list-categories.use-case.ts
        │       ├── list-categories.use-case.spec.ts
        │       ├── update-category.use-case.ts
        │       ├── update-category.use-case.spec.ts
        │       ├── delete-category.use-case.ts
        │       └── delete-category.use-case.spec.ts
        ├── domain/
        │   ├── entities/
        │   │   └── category.entity.ts
        │   └── repositories/
        │       └── category.repository.ts
        ├── infrastructure/
        │   ├── mappers/
        │   │   └── category.mapper.ts
        │   └── repositories/
        │       ├── firestore-category.repository.ts
        │       ├── cached-category.repository.ts  # Redis decorator
        │       └── cached-category.repository.spec.ts
        └── presentation/
            ├── controllers/
            │   └── categories.controller.ts
            └── routes/
                └── categories.routes.ts
```

## Layer Organization per Module

Cada módulo sigue esta estructura interna:

| Carpeta | Capa | Contenido |
|---------|------|-----------|
| `presentation/controllers/` | Presentation | Express handlers |
| `presentation/routes/` | Presentation | Express Router + middleware bindings |
| `application/use-cases/` | Application | Business logic orchestration |
| `application/dto/` | Application | Zod schemas + typed interfaces |
| `domain/entities/` | Domain | Entity interfaces |
| `domain/repositories/` | Domain | Repository interfaces (ports) |
| `infrastructure/repositories/` | Infrastructure | Firestore/Redis implementations |
| `infrastructure/mappers/` | Infrastructure | Firestore ↔ Domain conversion |

## Shared — Cross-Cutting Concerns

| Carpeta | Responsabilidad |
|---------|----------------|
| `shared/auth/` | JWT sign/verify |
| `shared/errors/` | `AppError` class + `ErrorCode` enum |
| `shared/logger/` | Firebase logger wrapper |
| `shared/middleware/` | Correlation ID, API key, auth, error handler |
| `shared/types/` | `NormalizedError`, `PaginatedResponse`, `AuthenticatedRequest` |
| `shared/utils/` | `normalizeEmail()` |
| `shared/validation/` | `validateSchema()` (Zod → AppError mapping) |

## Config — Infrastructure Singletons

| File | Responsibility |
|------|---------------|
| `environment.ts` | Firebase params → `Environment` interface, cached singleton |
| `firestore.ts` | Firestore client, lazy init with `getApps()` check |
| `redis.ts` | Redis client, optional graceful fallback, `isRedisAvailable()` |

## Naming Conventions

| Entity | Convention | Example |
|--------|-----------|---------|
| Files | kebab-case | `firestore-task.repository.ts` |
| Classes | PascalCase | `FirestoreTaskRepository` |
| Interfaces | PascalCase | `TaskRepository`, `Task` |
| Functions | camelCase | `validateSchema`, `signToken` |
| Constants | UPPER_CASE / camelCase | `COLLECTION`, `ErrorCode` |
| Zod schemas | camelCase | `createTaskSchema`, `loginSchema` |
| Test files | co-located `.spec.ts` | `login.use-case.spec.ts` |
