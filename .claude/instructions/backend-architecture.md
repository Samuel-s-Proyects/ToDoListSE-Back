# Backend Architecture Instructions

## Objective

Build the ToDoListSE backend as a clean, modular, maintainable API that fully satisfies the challenge requirements while demonstrating strong architectural judgment.

## Core backend stack

Use:

- Firebase Functions v2
- Express
- TypeScript
- Firestore as primary database
- Railway Redis as optional cache layer

## Entry point strategy

Use a **single HTTP function** as the entry point:

- exported function name: `api`
- Express mounted inside the function

Do not create a separate Cloud Function per route unless there is a very strong reason.

## Architectural style

Use a **modular monolith by feature** with **clean architecture / hexagonal separation** and **DDD tactical patterns only where they add value**.

This is not a place for ceremonial DDD.

Use DDD tactically through:

- entities
- repository contracts
- use cases
- infrastructure adapters
- factories where useful

## Official module structure

Use feature modules for:

- `auth`
- `users`
- `tasks`
- `categories`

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

## Shared backend structure

Use shared layers for cross-cutting concerns only.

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

- Express routes
- controllers
- request/response mapping
- DTO boundary integration
- invoking use cases

Should not contain:

- business logic
- persistence logic
- direct Firestore queries

### Application

Handles:

- use cases
- orchestration
- input contracts
- business flow coordination

Should not depend directly on Express or Firestore.

### Domain

Handles:

- entities
- repository interfaces
- domain-specific rules where appropriate
- value/object rules only if they add real value

Should stay independent from framework and infrastructure.

### Infrastructure

Handles:

- Firestore repositories
- Redis adapters
- mappers
- external integrations

## Architectural rules

- prefer feature boundaries over technical dumping grounds
- use repositories as ports
- keep controllers thin
- keep use cases focused
- do not create giant services
- avoid over-abstraction
- keep the system easy to explain in a technical review