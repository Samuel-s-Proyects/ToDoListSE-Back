# ToDoListSE Backend — Documentation Index

## Overview

Documentation del backend de **ToDoListSE**, una API REST construida como solución a la prueba técnica de Atom.

El backend es una API Express + TypeScript desplegada como una sola Cloud Function v2 en Firebase. Usa Firestore como base de datos, Redis (Railway) como cache opcional, JWT + API key para seguridad, Zod para validación, y Jest para testing. Arquitectura de modular monolith con clean architecture / hexagonal y DDD táctico.

## Documentation Map

| Document | Description |
|----------|-------------|
| [architecture.md](architecture.md) | Visión, Functions v2, Express, modular monolith, clean architecture, capas |
| [folder-structure.md](folder-structure.md) | Árbol de carpetas, convenciones, organización |
| [firestore-data.md](firestore-data.md) | Firestore, colecciones, queries, paginación cursor, índices |
| [transactions-versioning.md](transactions-versioning.md) | Transacciones, optimistic locking, conflictos, concurrency |
| [cache-redis.md](cache-redis.md) | Redis, cache-aside, invalidación, fallback, trade-offs |
| [auth-security.md](auth-security.md) | JWT, API key, middleware, CORS, secretos, decisiones |
| [validation-errors-http.md](validation-errors-http.md) | Zod, error contract, status codes, jerarquía de errores |
| [logging-observability.md](logging-observability.md) | Logs, trace ID, filosofía, qué se loguea y qué no |
| [features.md](features.md) | Auth, users, tasks, categories — contratos y decisiones |
| [testing.md](testing.md) | Jest, estrategia, cobertura, Definition of Done |
| [deploy.md](deploy.md) | Functions v2, Node 22, scripts, variables, CI/CD |
| [decisions.md](decisions.md) | Registro de decisiones técnicas (ADR-style) |
| [challenge-compliance.md](challenge-compliance.md) | Mapeo challenge → implementación |
| [engineering-principles.md](engineering-principles.md) | Principios aplicados con referencias reales |

## Quick Reference

```bash
cd functions

# Install
npm install

# Dev (emulators)
npm run serve

# Build
npm run build

# Test
npm test

# Lint
npm run lint

# Deploy
npm run deploy
```
