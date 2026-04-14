# Architecture

## Vision

API REST para gestión de tareas desplegada como una sola Cloud Function v2 de Firebase. Diseñada para cumplir el challenge técnico con arquitectura defensible y mejoras controladas que no contradicen los requerimientos.

## Why Firebase Functions v2

- El challenge requiere Cloud Functions / Firebase Functions
- Functions v2 (basado en Cloud Run) ofrece: configuración declarativa por función, `invoker: "public"` directo, mejor rendimiento de arranque, región configurable
- Compatible con el emulador local para desarrollo

## Why a Single `api` Function

```typescript
export const api = onRequest(
  { region: "us-central1", invoker: "public" },
  app,
);
```

- Una sola HTTP function reduce cold starts (una sola instancia sirve todo)
- Express multiroute dentro de la function = rutas organizadas sin multiplicar functions
- Firebase Hosting reescribe `/api/**` → function `api` (mismo dominio, sin CORS en producción)
- Simplifica deploy, monitoreo y costos

## Why Express

- Framework estándar requerido por el challenge
- Middleware chain natural: CORS → JSON → security headers → trace ID → API key → routes → error handler
- Compatible directamente con `onRequest()` de Firebase Functions
- Express 5 con tipado TypeScript

## Why Modular Monolith by Feature

```
modules/
├── auth/          # Login, register
├── users/         # User entity + persistence
├── tasks/         # CRUD + filters + pagination
└── categories/    # CRUD + Redis cache
```

- Cada módulo encapsula un dominio del negocio
- Módulos independientes con sus propias capas internas
- No hay dependencias circulares entre módulos
- Escalable a microservicios si fuera necesario (no en este scope)
- Alineado con feature-first del frontend

## Why Clean Architecture / Hexagonal

Cada módulo sigue esta separación de capas:

```
┌─────────────────────────┐
│    Presentation          │  Controllers + Routes (Express handlers)
├─────────────────────────┤
│    Application           │  Use Cases + DTOs (Zod schemas)
├─────────────────────────┤
│    Domain                │  Entities + Repository Interfaces (ports)
├─────────────────────────┤
│    Infrastructure        │  Firestore Repos + Redis Cache + Mappers
└─────────────────────────┘
```

- **Presentation**: Recibe HTTP, valida input, delega al use case, responde
- **Application**: Lógica de negocio orquestada en use cases; DTOs definen contratos de entrada
- **Domain**: Entidades puras + interfaces de repositorio (puertos). No depende de infraestructura
- **Infrastructure**: Implementaciones concretas (Firestore, Redis, mappers Firestore→Domain)

Las dependencias apuntan **hacia adentro**: Infrastructure implementa Domain, Application usa Domain, Presentation llama Application.

## Why DDD Tactical (Not Ceremonial)

Se aplican patrones tácticos de DDD donde agregan valor real:

| Patrón | Aplicación | Ejemplo |
|--------|-----------|---------|
| Entities | Sí | `Task`, `User`, `Category` con identidad |
| Repository interfaces | Sí | `TaskRepository`, `UserRepository` como puertos |
| Use Cases | Sí | `CreateTaskUseCase`, `LoginUseCase` |
| Value Objects | No | Complejidad no justificada en este scope |
| Aggregates | No | Cada entidad es su propio agregado simple |
| Domain Events | No | YAGNI — no hay event-driven |
| Domain Services | No | Use cases cubren esta responsabilidad |

Decisión: aplicar solo lo que mejora legibilidad, testability y separación de concerns. No DDD ceremonial.

## Layer Responsibilities

### Presentation

- Controllers reciben `Request`, extraen datos, llaman use case
- Routes definen endpoints y middleware (auth)
- No contienen lógica de negocio
- Manejan status codes (200, 201, 204)

### Application

- Use cases orquestan la lógica: validar → buscar → transformar → persistir → responder
- DTOs con Zod definen forma y validación del input
- Cada use case tiene una sola responsabilidad

### Domain

- Entities definen la forma de los objetos de negocio
- Repository interfaces son contratos (puertos) sin implementación
- No depende de Firestore, Redis, Express ni ninguna librería externa

### Infrastructure

- Repositorios concretos (Firestore) implementan los puertos del domain
- Mappers convierten entre formato Firestore y entidades de dominio
- CachedCategoryRepository decora el repositorio base con Redis

### Shared

- Cross-cutting concerns compartidos entre módulos
- Auth (JWT), errors (AppError), middleware, types, validation, logger, utils
- No lógica de negocio

### Config

- Singletons de infraestructura: Firestore client, Redis client, environment
- Inicialización lazy para compatibilidad con Functions

## Middleware Chain

```
Request
  → cors()
  → express.json()
  → securityHeadersMiddleware       (X-Content-Type-Options, X-Frame-Options, Referrer-Policy)
  → correlationIdMiddleware          (trace ID: x-trace-id header or UUID v4)
  → apiKeyMiddleware                 (validates x-api-key)
  → Router
    → /health                        (no auth)
    → /auth/*                        (no auth)
    → /tasks/* + authMiddleware      (JWT required)
    → /categories/* + authMiddleware (JWT required)
  → errorHandlerMiddleware           (normalizes errors → NormalizedError)
```

## Data Flow Example: Create Task

```
POST /api/tasks
  → apiKeyMiddleware (validates x-api-key)
  → authMiddleware (validates JWT, sets req.userId)
  → tasks.controller.create()
    → validateSchema(createTaskSchema, req.body)
    → createTaskUseCase.execute(userId, dto)
      → taskRepository.create(task)
        → FirestoreTaskRepository.create()
          → TaskMapper.toPersistence()
          → Firestore.add()
          → Return Task entity
    → res.status(201).json(task)
```
