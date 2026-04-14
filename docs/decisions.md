# Technical Decisions

## ADR-001: Firebase Functions v2

**Context**: El challenge requiere Cloud Functions / Firebase Functions.

**Decision**: Functions v2 (basado en Cloud Run) en vez de v1.

**Rationale**: Configuración declarativa por function (`region`, `invoker`), mejor rendimiento de arranque, compatibilidad completa con Firebase tooling. `invoker: "public"` evita configuración IAM manual.

---

## ADR-002: Single HTTP Function `api`

**Context**: Podría haber una function por endpoint o un grupo por módulo.

**Decision**: Una sola function `api` con Express multiroute.

**Rationale**: Reduce cold starts (una instancia sirve todo), simplifica deploy y monitoreo, un solo punto de entrada. Firebase Hosting reescribe `/api/**` → function `api`.

---

## ADR-003: Express

**Context**: El challenge requiere Express + TypeScript.

**Decision**: Express 5 como framework HTTP.

**Rationale**: Requerido por el challenge. Middleware chain natural para security, validation, error handling. Compatible directamente con `onRequest()`.

---

## ADR-004: Node 22

**Context**: Firebase Functions soporta Node 18, 20, 22.

**Decision**: Node 22 (latest LTS).

**Rationale**: Últimas APIs de Node, mejor rendimiento, ES2022 target en TypeScript.

---

## ADR-005: Modular Monolith by Feature

**Context**: El código podría organizarse por capa técnica (controllers/, services/) o por feature.

**Decision**: Modular monolith con módulos `auth`, `users`, `tasks`, `categories`.

**Rationale**: Cada módulo encapsula un dominio con sus propias capas. Independencia entre módulos, alineado con feature-first del frontend, escalable si se necesita separar.

---

## ADR-006: Clean Architecture / Hexagonal

**Context**: El challenge pide "arquitectura limpia o hexagonal".

**Decision**: Clean architecture con separación Presentation → Application → Domain → Infrastructure.

**Rationale**: Dependencias apuntan hacia el dominio. Repositories son puertos (interfaces en domain) con adaptadores (Firestore en infrastructure). Use cases contienen lógica de negocio. Controllers son thin.

---

## ADR-007: DDD Táctico (No Ceremonial)

**Context**: El challenge menciona DDD, repositorios, factories, singletons.

**Decision**: DDD táctico selectivo — entities, repositories, use cases. Sin value objects, aggregates, domain events.

**Rationale**: Aplicar solo patrones que agregan valor real. Value objects y aggregates serían overengineering para el scope. Entities + repositories + use cases cubren las necesidades.

---

## ADR-008: Firestore as Source of Truth

**Context**: El challenge requiere Firebase Firestore.

**Decision**: Firestore como base de datos primaria y única fuente de verdad.

**Rationale**: Requerido por el challenge. Modelado query-driven (no relacional). Colecciones top-level filtradas por `userId`.

---

## ADR-009: Redis Only for Categories

**Context**: Redis disponible en Railway como cache layer.

**Decision**: Redis cache-aside solo para categories.

**Rationale**: Categories son datos que cambian poco y se leen frecuentemente (dropdown en form de tareas). Tasks cambian mucho y tienen filtros variables — no candidatos para cache simple. TTL 5 minutos, invalidación on-write, fallback graceful.

---

## ADR-010: Zod for Validation

**Context**: Necesidad de validar input en boundaries.

**Decision**: Zod como librería de validación para DTOs.

**Rationale**: Tipado TypeScript end-to-end (infer types from schemas), API declarativa, mapeo limpio de errores a `AppError.validation()`. Un solo punto de validación: `validateSchema()`.

---

## ADR-011: Jest for Testing

**Context**: Necesidad de testing backend.

**Decision**: Jest 30 con ts-jest.

**Rationale**: Framework estándar en el ecosistema Node/TypeScript. Mocking integrado, runners paralelos, coverage reporting. Tests co-located con código fuente (`.spec.ts`).

---

## ADR-012: JWT + API Key

**Context**: El challenge requiere seguridad en comunicación con API.

**Decision**: JWT para autenticación + API key global en header `x-api-key`.

**Rationale**: JWT identifica al usuario. API key previene acceso de clients no autorizados. Doble capa de seguridad sin complejidad excesiva.

---

## ADR-013: Normalized Error Contract

**Context**: Frontend necesita manejar errores de forma predecible.

**Decision**: Contrato `{ code, message, details, traceId }` para todos los errores.

**Rationale**: `code` es el driver del comportamiento en frontend (no `message`). `details` da información estructurada (campos inválidos, versiones en conflicto). `traceId` permite correlación end-to-end.

---

## ADR-014: Cursor-Based Pagination

**Context**: Tasks necesitan paginación.

**Decision**: Cursor-based (Firestore `startAfter`) en vez de offset.

**Rationale**: Firestore no soporta offset eficientemente. Cursor-based es O(1) para cada página. El cursor es el document ID. Frontend trata el cursor como opaco.

---

## ADR-015: Simple Search (No Full-Text Engine)

**Context**: El challenge pide listar/buscar tareas.

**Decision**: Búsqueda simple con `title.toLowerCase().includes(search)` post-query.

**Rationale**: Firestore no tiene full-text search nativo. Agregar Algolia/Elasticsearch sería overengineering. Búsqueda bounded (sobre los resultados paginados) es suficiente para el scope.

---

## ADR-016: Logging with Trace ID

**Context**: Necesidad de observabilidad en producción.

**Decision**: Firebase logger nativo + correlation ID (UUID v4) en cada request.

**Rationale**: Cloud Logging integrado sin librería adicional. Trace ID permite seguir una request desde frontend hasta backend. Logs con criterio — solo eventos significativos.

---

## ADR-017: Efficient Queries + Intentional Indexes

**Context**: Firestore require índices compuestos para queries con múltiples filtros.

**Decision**: 4 composite indexes definidos en `firestore.indexes.json`.

**Rationale**: Cubren: tasks base (userId+deletedAt+createdAt), tasks by status, tasks by category, categories sorted. No sobre-indexar — solo lo necesario para las queries reales.

---

## ADR-018: Soft Delete for Tasks

**Context**: Tasks se pueden eliminar.

**Decision**: Soft delete con `deletedAt` timestamp.

**Rationale**: Permite recuperación futura, auditoría, y evita perder datos accidentalmente. Queries filtran `where("deletedAt", "==", null)`. Categories usan hard delete (menos críticas).

---

## ADR-019: Optimistic Locking with Version Field

**Context**: Múltiples requests pueden modificar la misma task.

**Decision**: Campo `version` en tasks, verificado via Firestore transaction.

**Rationale**: Previene lost updates. Frontend envía versión actual → backend verifica en transaction → 409 si no coincide. Patrón liviano vs pessimistic locking.
