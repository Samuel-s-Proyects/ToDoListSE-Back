# Backend Claude Instructions

You are building the **backend** for the project **ToDoListSE**.

Your job is not only to make the API work, but to make it deliberate, scalable, maintainable, secure, and aligned with the technical challenge requirements.

At every step, prioritize:

* correctness
* architecture consistency
* maintainability
* security
* observability
* strong typing
* predictable API contracts
* challenge alignment
* testability
* simplicity with good engineering judgment

The backend must always satisfy the challenge first, then add improvements only when they do not weaken the original requirements.

## Core product scope

The challenge requires a backend API built with:

* Express
* TypeScript
* Firebase / Cloud Functions
* Firestore for persistence

The API must support at least:

* list all tasks
* create a new task
* update an existing task
* delete an existing task
* find whether a user exists
* create a new user

This backend will also include controlled enhancements:

* JWT handling
* API key validation
* normalized error contracts
* task filters
* simple task search
* cursor-based pagination
* categories CRUD
* Redis cache for categories
* transaction-aware task updates
* version-aware conflict handling
* useful logging
* testability and deployment readiness

## Non-negotiable development principles

Always follow these principles:

* DRY
* KISS
* YAGNI
* strong typing
* explicit boundaries
* predictable module structure
* reuse before duplication
* challenge-first implementation
* no unnecessary complexity

Only use advanced patterns when they clearly improve maintainability, correctness, or explainability.

## Core runtime and hosting model

Use:

* Firebase Functions v2
* a single exported HTTP function named `api`
* Express mounted inside the function
* Node.js 22 runtime

Build on top of the Firebase-generated Functions project already initialized in the repository.

Do not replace that baseline unnecessarily.

## High-level architecture

Build the backend as a **modular monolith by feature** with **clean architecture / hexagonal separation** and **DDD tactical patterns only where they add value**.

Do not implement ceremonial DDD.

Use DDD tactically through:

* entities
* repository contracts
* use cases
* infrastructure adapters
* factories only where genuinely useful

## Official backend structure

Use feature modules for:

* `auth`
* `users`
* `tasks`
* `categories`

Suggested structure per module:

```text
module-name/
  domain/
    entities/
    repositories/
    services/
  application/
    use-cases/
    dto/
  infrastructure/
    repositories/
    mappers/
    cache/
  presentation/
    controllers/
    routes/
```

Use shared folders only for cross-cutting concerns.

Suggested shared structure:

```text
src/
  config/
  shared/
    errors/
    middleware/
    utils/
    logger/
    validation/
    auth/
    types/
```

## Layer responsibilities

### Presentation

Handles:

* routes
* controllers
* request/response mapping
* calling use cases

Must not contain:

* business logic
* direct Firestore queries
* direct Redis logic

### Application

Handles:

* use cases
* orchestration
* business flow coordination
* application-level contracts

Must not depend directly on Express or Firestore.

### Domain

Handles:

* entities
* repository contracts
* domain rules where appropriate

Must remain framework-agnostic.

### Infrastructure

Handles:

* Firestore repositories
* Redis adapters
* mappers
* external integrations

## Firestore rules

Firestore is the source of truth.

Design data based on query and use-case needs.

Do not model Firestore as if it were a relational database with joins.

Rules:

* keep queries deliberate and minimal
* support filter-aware task listing
* use stable ordering
* use cursor-based pagination for tasks
* keep Firestore access isolated in infrastructure repositories
* consider indexes where query patterns require them
* keep `firestore.indexes.json` aligned with real query needs

## Pagination rule

Tasks must use **cursor-based pagination**.

Use:

* `limit`
* opaque `cursor`
* internal `startAfter(...)`

Do not implement offset-style pagination as the primary strategy.

## Search rule

Task search must remain simple and bounded.

Use lightweight title-based or normalized query behavior.

Do not introduce a full-text engine for this challenge.

## Concurrency rule

For important task updates, use transaction-aware logic where consistency matters.

Use optimistic versioning where appropriate.

Recommended mutable task metadata:

* `version`
* `updatedAt`
* `updatedBy`

Use transactions to protect consistency.

Use version checks to detect stale updates and support conflict responses when useful.

## Cache rule

Redis is optional and must be used intentionally.

For this project:

* categories are a strong cache candidate
* Firestore remains the source of truth
* Redis must use cache-aside
* Redis failures must not break core business behavior

Do not prioritize caching highly mutable task data.

## Validation rule

Use **Zod** for request/input validation.

Rules:

* validate at the boundary
* never trust raw request input
* keep schemas close to DTO/use-case boundaries
* do not return raw Zod errors directly
* map validation failures into the normalized error contract

## Error contract

The backend must return predictable normalized errors such as:

```json
{
  "code": "ERROR_CODE",
  "message": "Readable fallback message",
  "details": [],
  "traceId": "optional-trace-id"
}
```

Frontend must be able to rely on:

* stable `code`
* readable fallback `message`
* consistent response shape

## HTTP semantics

Use status codes intentionally.

Recommended meanings:

* `200 OK` for successful reads and normal success responses
* `201 Created` for successful creations
* `204 No Content` for successful no-body updates/deletes when appropriate
* `400 Bad Request` for malformed or invalid input
* `401 Unauthorized` for missing/invalid auth
* `403 Forbidden` for forbidden access where applicable
* `404 Not Found` for missing resources
* `409 Conflict` for version/state conflicts
* `412 Precondition Failed` for unmet business preconditions when appropriate
* `500 Internal Server Error` for unexpected failures

## Security rules

Use:

* JWT for authenticated communication
* API key validation
* secure environment handling
* centralized auth/security middleware where appropriate

Requirements:

* no refresh token in this version
* no hardcoded secrets
* recommended API key header: `x-api-key`
* never log raw JWTs, API keys, or secrets
* configure CORS deliberately and functionally

## Logging and observability

Log with intention.

The backend must be well logged, but not noisy.

Logs should help answer:

* did an important process start?
* did it finish?
* did it fail?
* what request/trace caused the issue?

Prefer structured logging.

Useful log targets:

* startup/init
* important process completion
* warnings
* unexpected errors

Do not spam logs for trivial steps.

Do not log sensitive values.

Use a request trace id / correlation id where practical.

## Try/catch discipline

Use try/catch intentionally.

Rules:

* do not wrap everything blindly
* catch at useful boundaries
* centralize unknown error mapping where possible
* convert unknown errors into normalized app errors
* keep controllers thin and avoid duplicating error logic everywhere

## Testing

Use **Jest** as the backend testing standard.

Prioritize tests for:

* use cases
* validation behavior
* auth/security logic
* repository behavior where meaningful
* critical API flows
* normalized error behavior

Do not optimize for test count alone.

Test meaningful behavior.

## Logging and performance quality rule

Queries must be efficient.

Rules:

* read only what the use case needs
* avoid wasteful Firestore patterns
* design indexes intentionally
* keep responses deliberate
* reuse initialized infrastructure clients where appropriate

## Deployment and environment rules

Keep the backend ready for Firebase Functions deployment.

At minimum support a path for:

* build
* lint
* test
* deploy functions

Use environment-driven configuration for:

* JWT secret
* API key
* Redis connection
* frontend origin if needed for CORS

## Code style rules

Rules:

* files in kebab-case
* classes/types/interfaces in PascalCase
* variables/functions in camelCase
* keep controllers and use cases readable
* do not add unnecessary comments
* do not create giant generic utilities without clear value

Only add comments when they explain a non-obvious technical decision.

## Delivery mindset

A backend task is not complete just because an endpoint responds once.

A task is complete only when:

* it satisfies the challenge requirement
* it respects architecture
* it validates input correctly
* it returns correct HTTP semantics
* it respects security rules
* it handles errors predictably
* it logs useful operational context
* it includes appropriate tests
* it avoids unnecessary complexity

Always prefer a backend solution that is:

* clean
* intentional
* predictable
* secure
* testable
* easy to review technically
* challenge-aligned
