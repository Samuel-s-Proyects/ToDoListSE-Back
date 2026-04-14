# ToDoListSE — Backend

Backend de **ToDoListSE**, una API REST construida como solución a la prueba técnica de Atom.

API Express + TypeScript desplegada como una sola Cloud Function v2 en Firebase. Firestore como base de datos, Redis (Railway) como cache opcional para categorías, JWT + API key para seguridad, Zod para validación, Jest para testing. Arquitectura de modular monolith con clean architecture / hexagonal y DDD táctico.

**Producción**: https://todolistsamuelescobar.web.app/api

## Inicio rápido

```bash
cd functions

# Instalar dependencias
npm install

# Iniciar con emuladores de Firebase
npm run serve
# API en http://localhost:5001
# Firestore emulator en http://localhost:8080
# UI emuladores en http://localhost:4000
```

## Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run serve` | Build + Firebase emulators (Functions + Firestore) |
| `npm run build` | Compilar TypeScript |
| `npm run build:watch` | Compilar en modo watch |
| `npm test` | Ejecutar tests (Jest) |
| `npm run test:watch` | Tests en modo watch |
| `npm run test:coverage` | Tests con reporte de cobertura |
| `npm run lint` | Ejecutar linter (ESLint) |
| `npm run deploy` | Deploy a Firebase Functions |

## Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| Runtime | Node.js 22 |
| Language | TypeScript 6 (strict) |
| Framework | Express 5 |
| Hosting | Firebase Functions v2 (Cloud Run) |
| Database | Firebase Firestore |
| Cache | Redis (Railway) — opcional, cache-aside |
| Auth | JWT (jsonwebtoken) + API key |
| Validation | Zod 4 |
| Testing | Jest 30 + ts-jest |
| CI/CD | GitHub Actions |

## Arquitectura

```
functions/src/
├── index.ts              # Cloud Function entry (onRequest)
├── app/                  # Express setup + routes
├── config/               # Firestore, Redis, Environment singletons
├── shared/               # Auth, errors, middleware, validation, types
└── modules/
    ├── auth/             # Login + register (JWT emission)
    ├── users/            # User entity + Firestore persistence
    ├── tasks/            # CRUD + filters + pagination + versioning
    └── categories/       # CRUD + Redis cache decorator
```

Cada módulo sigue clean architecture: `presentation/` → `application/` → `domain/` → `infrastructure/`.

## Endpoints

### Auth (API key only)

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/auth/login` | Login con email |
| `POST` | `/auth/register` | Crear cuenta (email + nombre) |

### Tasks (API key + JWT)

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/tasks` | Listar con filtros + paginación cursor |
| `GET` | `/tasks/:id` | Detalle de tarea |
| `POST` | `/tasks` | Crear tarea |
| `PUT` | `/tasks/:id` | Actualizar (con version check) |
| `PATCH` | `/tasks/:id/toggle` | Toggle completada/pendiente |
| `DELETE` | `/tasks/:id` | Soft delete |

### Categories (API key + JWT)

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/categories` | Listar (cached) |
| `POST` | `/categories` | Crear |
| `PUT` | `/categories/:id` | Actualizar |
| `DELETE` | `/categories/:id` | Eliminar |

## Seguridad

- **API key**: Header `x-api-key` en todos los requests
- **JWT**: Header `Authorization: Bearer <token>` en rutas protegidas
- **Security headers**: X-Content-Type-Options, X-Frame-Options, Referrer-Policy
- **CORS**: Origen configurable por entorno
- **Firestore rules**: Deny all (auth validada en middleware Express)

## Variables de entorno

Configuradas via Firebase params (`defineString`) o `.env` local:

| Variable | Descripción | Default (dev) |
|----------|-------------|---------------|
| `JWT_SECRET` | Secret para firmar JWT | `dev-jwt-secret-change-in-production` |
| `API_KEY` | API key global | `dev-api-key-change-in-production` |
| `REDIS_URL` | URL de Redis | `` (vacío = desactivado) |
| `CORS_ORIGIN` | Origen CORS permitido | `http://localhost:4200` |
| `JWT_EXPIRES_IN` | Expiración del token | `24h` |

## Testing

```bash
npm test    # 88 tests, 17 spec files
```

Cobertura: use cases, DTOs/validación, cache decorator, error hierarchy, validation pipeline.

## Deploy

```bash
# Functions only
npm run deploy

# Full (Hosting + Functions + Firestore rules)
cd .. && firebase deploy
```

Predeploy automático ejecuta lint + build antes de deploy.

## Documentación detallada

La carpeta [`docs/`](docs/README.md) contiene documentación completa:

| Documento | Contenido |
|-----------|-----------|
| [architecture](docs/architecture.md) | Functions v2, Express, modular monolith, clean architecture |
| [folder-structure](docs/folder-structure.md) | Árbol, convenciones, capas |
| [firestore-data](docs/firestore-data.md) | Colecciones, queries, paginación, índices |
| [transactions-versioning](docs/transactions-versioning.md) | Transacciones, optimistic locking, conflictos |
| [cache-redis](docs/cache-redis.md) | Redis, cache-aside, invalidación, fallback |
| [auth-security](docs/auth-security.md) | JWT, API key, CORS, secretos |
| [validation-errors-http](docs/validation-errors-http.md) | Zod, error contract, status codes |
| [logging-observability](docs/logging-observability.md) | Logs, trace ID, filosofía |
| [features](docs/features.md) | Auth, users, tasks, categories |
| [testing](docs/testing.md) | Jest, estrategia, cobertura, DoD |
| [deploy](docs/deploy.md) | Functions v2, CI/CD, emuladores |
| [decisions](docs/decisions.md) | 19 decisiones técnicas (ADR) |
| [challenge-compliance](docs/challenge-compliance.md) | Mapeo challenge → implementación |
| [engineering-principles](docs/engineering-principles.md) | Principios aplicados |

## Frontend

El frontend (Angular 17) está en el repositorio [ToDoListSE-Front](https://github.com/Samuel-s-Proyects/ToDoListSE-Front).
