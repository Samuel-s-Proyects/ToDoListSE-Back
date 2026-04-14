# Backend Tasks Feature Skill

## Purpose

Use this skill whenever you implement or modify backend behavior for tasks.

## Core responsibility

Tasks are the central business feature of the challenge.

## Required capabilities

- list tasks
- create task
- update task
- delete task
- mark task completed/pending
- filter tasks
- search tasks
- paginate tasks with cursor-based pagination

## Consistency rule

Important task updates should be concurrency-aware.

Use transaction-aware logic where needed.

Use versioning when useful for stale update detection.

## Query rule

Task queries must support:

- user scoping
- optional category filtering
- optional completion filtering
- stable ordering
- cursor pagination

## API contract rule

Keep list responses predictable.

Cursor-based list responses should be stable and frontend-friendly.

## When to apply this skill

Use this skill whenever:

- implementing task use cases
- designing task repositories
- implementing filters/search/pagination
- handling task update concurrency