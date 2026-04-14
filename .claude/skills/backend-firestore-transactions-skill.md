# Backend Firestore and Transactions Skill

## Purpose

Use this skill whenever you model data, query Firestore, implement repository behavior, or deal with consistency and concurrency.

## Core database rule

Firestore is the source of truth.

Model Firestore based on query and use-case needs.

Do not treat Firestore as if it were a relational database with joins.

## Repository rule

All Firestore access must stay inside infrastructure repositories.

Do not query Firestore directly from controllers or use cases.

## Query design rules

Queries must be:

- deliberate
- minimal
- filter-aware
- order-aware
- index-aware
- easy to explain

Avoid wasteful read patterns.

## Pagination rule

Use **cursor-based pagination** for tasks.

The backend contract should use:

- `limit`
- opaque `cursor`
- internal `startAfter(...)`

Do not implement offset-style pagination as the primary strategy.

## Search rule

Search for tasks must remain simple and bounded.

Use lightweight title-based or normalized query behavior.

Do not introduce full-text infrastructure for this challenge.

## Index rule

Use indexes intentionally.

Rules:

- rely on automatic indexes when sufficient
- add composite indexes only when required by real query patterns
- keep `firestore.indexes.json` aligned with actual backend usage
- do not add speculative indexes without need

## Transactions rule

Use Firestore transactions where consistency matters.

Apply transaction-aware logic especially for important task updates.

## Versioning rule

For mutable entities like tasks, use optimistic versioning where useful.

Recommended task metadata:

- `version`
- `updatedAt`
- `updatedBy`

Use version checks to detect stale updates and return controlled conflict responses.

## Concurrency understanding rule

Use transactions to protect consistency.

Use version checks to protect client intent and detect stale updates.

These two mechanisms are complementary, not interchangeable.

## Mapping rule

Keep clear boundaries between:

- Firestore document shape
- domain model
- API response DTO

Do not let Firestore-specific structure leak across the backend.

## When to apply this skill

Use this skill whenever:

- creating repositories
- designing Firestore collections/documents
- implementing list/search/filter/pagination
- handling task update consistency
- reviewing query efficiency and indexing