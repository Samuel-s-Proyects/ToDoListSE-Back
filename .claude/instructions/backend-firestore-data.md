# Backend Firestore and Data Instructions

## Objective

Use Firestore as the primary database in a way that is efficient, scalable, query-aware, and aligned with backend business rules.

## Database role

Firestore is the source of truth.

Redis is only an optional cache layer for suitable read-heavy data such as categories.

## Core collections

The backend should support at least:

- `users`
- `tasks`
- `categories`
- optional audit/event collections if useful

## Firestore modeling rules

Model documents based on read/query needs.

Do not model Firestore as if it were a relational database with joins.

Keep documents practical and query-oriented.

## Query discipline

Queries must be designed intentionally.

Rules:

- query only what the use case needs
- keep filters explicit
- order intentionally
- paginate with cursors
- avoid wasteful query patterns
- do not simulate relational patterns badly

## Pagination

Tasks must use **cursor-based pagination**.

Do not use offset-style pagination as the primary approach.

Use:

- `limit`
- cursor token
- backend `startAfter(...)`

## Search

Task search should be simple and controlled.

Do not introduce a full-text search engine for this challenge.

Use a lightweight search strategy, such as normalized title-based querying or bounded search behavior that is easy to reason about.

## Query efficiency

Design queries with efficiency in mind.

Always prefer:

- predictable filters
- predictable ordering
- minimal reads
- index-aware design

## Index strategy

Use indexes where they are actually needed.

Rules:

- basic queries rely on automatic indexes when sufficient
- compound queries should be backed by composite indexes when needed
- keep `firestore.indexes.json` aligned with the actual query design
- do not add random indexes without a real query need
- document important indexes in setup notes when they support critical flows

## Common backend query scenarios

### Tasks listing

The tasks list should support:

- user scoping
- optional category filter
- optional completed filter
- cursor pagination
- stable ordering

### Categories

Categories should support efficient list retrieval and cache-friendly access.

## Concurrency and consistency

For important task updates, use transaction-aware logic.

Support:

- Firestore transactions where consistency matters
- optimistic versioning via a `version` field when useful
- conflict-aware updates for concurrent modifications

## Versioning rule

For mutable entities like tasks, consider:

- `version`
- `updatedAt`
- `updatedBy`

Use version checks to detect stale updates and support conflict responses when appropriate.

## Repository rule

Firestore access must stay inside infrastructure repositories.

Do not query Firestore directly from controllers or use cases.

## Mapping rule

Keep a clear boundary between:

- Firestore document shape
- domain/application models
- API response DTOs

Do not let raw Firestore structure leak everywhere.