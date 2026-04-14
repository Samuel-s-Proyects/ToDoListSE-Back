# Logging & Observability

## Philosophy

Logging debe ser útil para diagnosticar problemas, no ruido que dificulte la lectura. Se loguean eventos significativos de lifecycle, errores, y warnings — no el flujo normal de cada request.

## Logger

```typescript
// shared/logger/logger.ts
import { logger } from "firebase-functions";
export { logger };
```

Usa el logger nativo de Firebase Functions, que se integra con Cloud Logging. No se agrega una librería de logging adicional.

## Trace ID / Correlation ID

```typescript
// shared/middleware/correlation-id.middleware.ts
export function correlationIdMiddleware(req, res, next) {
  const traceId = req.headers["x-trace-id"] || uuidv4();
  (req as AuthenticatedRequest).traceId = traceId;
  next();
}
```

- Cada request recibe un `traceId` único (UUID v4) o usa el que viene en el header `x-trace-id`
- El `traceId` se incluye en todas las respuestas de error (`NormalizedError.traceId`)
- Permite correlacionar: request → logs → error response → frontend error display

## What Gets Logged

### Startup / Lifecycle

```typescript
logger.info("ToDoListSE API initialized");
logger.info("Redis connected");
logger.warn("Redis connection failed, cache disabled");
```

### Successful Operations (key events only)

```typescript
logger.info("User logged in", { userId, traceId });
logger.info("Task created", { taskId, userId, traceId });
logger.info("Task updated", { taskId, userId, traceId });
logger.info("Task toggled", { taskId, completed, userId, traceId });
logger.info("Task deleted", { taskId, userId, traceId });
logger.info("Category created", { categoryId, userId, traceId });
```

### Cache Events

```typescript
logger.info("Categories cache hit", { userId });
logger.info("Categories cache miss", { userId });
logger.warn("Redis error, falling back to Firestore", { error });
```

### Errors

```typescript
// Server errors (500) → logger.error
logger.error("Server error", { code, message, traceId });

// Unhandled errors → logger.error with stack
logger.error("Unhandled error", { message, stack, traceId });
```

## What Does NOT Get Logged

| Excluded | Why |
|----------|-----|
| Request bodies | May contain sensitive data |
| JWT tokens | Security — never log credentials |
| API keys | Security |
| Full stack traces of expected errors | Not useful (400, 404, etc.) |
| Every HTTP request | Firebase Functions already logs request/response |
| Successful GET responses | Would be noise |
| Passwords/secrets | Never |

## Expected vs Unexpected Errors

| Type | Status | Logged? | Level |
|------|--------|---------|-------|
| Validation error | 400 | No (expected) | — |
| Not found | 404 | No (expected) | — |
| Unauthorized | 401 | No (expected) | — |
| Conflict (version) | 409 | No (expected) | — |
| Server error (AppError 500) | 500 | Yes | `error` |
| Unhandled error | 500 | Yes + stack | `error` |
| Redis failure | N/A | Yes | `warn` |

Errores esperados (4xx) son flujo normal de la aplicación — no se loguean porque no indican un problema del sistema. Solo errores 5xx y fallos de infraestructura se loguean.

## Observability

### End-to-End Trace

```
Frontend request
  → x-api-key header
  → x-trace-id header (optional)
  → Backend correlationIdMiddleware (generates/uses traceId)
  → Logs include traceId
  → Error response includes traceId
  → Frontend ErrorInterceptor extracts traceId
```

### Cloud Logging Integration

Firebase Functions logs automáticamente se envían a Cloud Logging, donde:
- Se pueden filtrar por severity (info, warn, error)
- Se pueden buscar por traceId
- Se pueden correlacionar con function invocations

### Monitoring Points

| What | Where | How |
|------|-------|-----|
| Function invocations | Cloud Functions dashboard | Automatic |
| Error rate | Cloud Logging | Filter by severity=ERROR |
| Cache performance | Application logs | "cache hit" / "cache miss" |
| Redis health | Application logs | "Redis connected" / warnings |
| Request tracing | traceId in logs + responses | Manual correlation |
