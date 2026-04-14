# Backend Architecture Skill

## Purpose

Use this skill whenever you create, refactor, or extend the backend architecture of ToDoListSE.

The goal is to keep the backend modular, challenge-aligned, testable, and easy to evolve.

## Core architectural rule

Build the backend as a **modular monolith by feature** using:

- Firebase Functions v2
- Express
- TypeScript
- Firestore
- optional Redis cache

Use **clean architecture / hexagonal separation** with **DDD tactical patterns only where they add value**.

Do not apply ceremonial DDD.

## Entry point rule

Use a **single HTTP function** named `api` as the main entry point.

Mount Express inside that function.

Do not create one Cloud Function per endpoint unless there is a very strong reason.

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

## Layer rules

### Presentation

Responsible for:

- routes
- controllers
- request/response mapping
- invoking use cases

Must not contain:

- business logic
- direct Firestore logic
- cache logic

### Application

Responsible for:

- use cases
- orchestration
- business flow coordination
- input/output application contracts

Must not depend directly on Express or Firestore.

### Domain

Responsible for:

- entities
- repository contracts
- domain rules where appropriate

Must remain framework-agnostic.

### Infrastructure

Responsible for:

- Firestore repositories
- Redis adapters
- mappers
- external integrations

## Architectural quality rules

Prefer:

- thin controllers
- focused use cases
- explicit repository contracts
- feature-local reasoning
- clear boundaries

Avoid:

- giant god services
- generic utility-heavy architecture
- business logic leaking into presentation
- Firestore usage outside infrastructure
- architecture by trend

## When to apply this skill

Use this skill whenever:

- creating backend folders/modules
- deciding where logic belongs
- refactoring controllers/services/use cases
- reviewing backend structure quality