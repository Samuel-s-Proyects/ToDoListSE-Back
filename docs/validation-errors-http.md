# Validation, Errors & HTTP

## Zod Validation

### Strategy

Toda validación de input se hace con Zod en la capa de Application (DTOs). La validación ocurre en el boundary — al recibir datos del controller, antes de ejecutar lógica de negocio.

### validateSchema()

```typescript
// shared/validation/validate.ts
function validateSchema<T>(schema: ZodSchema<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const details = result.error.issues.map(issue => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
    throw AppError.validation("Validation failed", details);
  }
  return result.data;
}
```

- `safeParse` (no `parse`) para control de errores
- Mapea errores de Zod a `ValidationErrorDetail[]`
- Lanza `AppError.validation()` (400) con detalles por campo

### Zod Schemas

| Schema | Module | Fields |
|--------|--------|--------|
| `loginSchema` | Auth | `email: z.string().email().trim().toLowerCase()` |
| `createUserSchema` | Auth | `email, name: z.string().min(1).max(100).trim()` |
| `createTaskSchema` | Tasks | `title (1-200), description (max 1000), categoryId (nullable)` |
| `updateTaskSchema` | Tasks | `title?, description?, categoryId?, completed?, version (required)` |
| `toggleTaskSchema` | Tasks | `version (required)` |
| `listTasksSchema` | Tasks | `limit (1-100, default 20), cursor?, categoryId?, completed? (coerced), search? (max 100)` |
| `createCategorySchema` | Categories | `name (1-50), color (hex regex)` |
| `updateCategorySchema` | Categories | `name?, color?` |

## Error Contract

### NormalizedError

```typescript
interface NormalizedError {
  code: string;        // ErrorCode enum value
  message: string;     // Human-readable fallback
  details: unknown[];  // Structured error details
  traceId?: string;    // Request correlation ID
}
```

### ErrorCode Enum

```typescript
enum ErrorCode {
  VALIDATION_ERROR     = "VALIDATION_ERROR",
  NOT_FOUND            = "NOT_FOUND",
  USER_NOT_FOUND       = "USER_NOT_FOUND",
  TASK_NOT_FOUND       = "TASK_NOT_FOUND",
  CATEGORY_NOT_FOUND   = "CATEGORY_NOT_FOUND",
  USER_ALREADY_EXISTS  = "USER_ALREADY_EXISTS",
  CONFLICT             = "CONFLICT",
  UNAUTHORIZED         = "UNAUTHORIZED",
  FORBIDDEN            = "FORBIDDEN",
  PRECONDITION_FAILED  = "PRECONDITION_FAILED",
  INTERNAL_ERROR       = "INTERNAL_ERROR",
}
```

### AppError Class

```typescript
class AppError extends Error {
  code: ErrorCode;
  statusCode: number;
  details: unknown[];

  // Factory methods:
  static validation(message, details?): AppError    // 400
  static notFound(code, message): AppError           // 404
  static unauthorized(message?): AppError            // 401
  static forbidden(message?): AppError               // 403
  static conflict(message, details?): AppError       // 409
  static preconditionFailed(message): AppError       // 412
  static internal(message?): AppError                // 500
}
```

## Error Hierarchy

```
Error
  └── AppError
        ├── validation → 400 (VALIDATION_ERROR)
        ├── unauthorized → 401 (UNAUTHORIZED)
        ├── forbidden → 403 (FORBIDDEN)
        ├── notFound → 404 (USER_NOT_FOUND, TASK_NOT_FOUND, etc.)
        ├── conflict → 409 (CONFLICT, USER_ALREADY_EXISTS)
        ├── preconditionFailed → 412 (PRECONDITION_FAILED)
        └── internal → 500 (INTERNAL_ERROR)
```

## Error Handler Middleware

```typescript
function errorHandlerMiddleware(err, req, res, next) {
  const traceId = req.traceId;

  if (err instanceof AppError) {
    // Known error → structured response
    if (err.statusCode >= 500) {
      logger.error("Server error", { code: err.code, message: err.message, traceId });
    }
    res.status(err.statusCode).json({ code: err.code, message: err.message, details: err.details, traceId });
    return;
  }

  // Unknown error → 500 with generic message
  logger.error("Unhandled error", { message: err.message, stack: err.stack, traceId });
  res.status(500).json({ code: "INTERNAL_ERROR", message: "An unexpected error occurred", details: [], traceId });
}
```

- Errores conocidos (`AppError`): se envían con su status code y detalles
- Errores desconocidos: siempre 500, mensaje genérico (no expone internals)
- Todos los errores llevan `traceId` para correlación

## Status Codes

| Code | Usage | Example |
|------|-------|---------|
| `200` | Read successful, update successful | GET /tasks, PUT /tasks/:id |
| `201` | Resource created | POST /tasks, POST /categories, POST /auth/register |
| `204` | Deleted (no body) | DELETE /tasks/:id, DELETE /categories/:id |
| `400` | Validation failed | Missing required field, invalid format |
| `401` | Unauthorized | Missing/invalid JWT, missing/invalid API key |
| `403` | Forbidden | Available pero no usado actualmente |
| `404` | Not found | Task/User/Category not found |
| `409` | Conflict | Version mismatch, user already exists |
| `412` | Precondition failed | Available, reserved |
| `500` | Server error | Unhandled exceptions |

## How Frontend Consumes Errors

```
Backend Response:
  { code: "CONFLICT", message: "Task was modified...", details: [...], traceId: "..." }
     ↓
ErrorInterceptor (frontend):
  Normalizes to NormalizedError { code, message, details, traceId }
     ↓
Component:
  if (err.code === "CONFLICT") → show "tasks.conflictError" (translated)
  if (err.code === "USER_NOT_FOUND") → open create account dialog
  else → show generic error message
```

El `code` es el driver principal del comportamiento. El `message` es fallback legible. El frontend nunca compara strings del `message` — solo usa `code`.

## Validation Error Example

```json
// POST /tasks with invalid body
{
  "code": "VALIDATION_ERROR",
  "message": "Validation failed",
  "details": [
    { "field": "title", "message": "Required" },
    { "field": "description", "message": "String must contain at most 1000 character(s)" }
  ],
  "traceId": "a1b2c3-..."
}
```
