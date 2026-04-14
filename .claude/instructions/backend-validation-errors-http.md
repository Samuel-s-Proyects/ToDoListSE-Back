# Backend Validation, Error Handling, and HTTP Instructions

## Objective

Provide a predictable, secure, and frontend-friendly API contract.

## Validation standard

Use **Zod** for DTO/input validation.

Rules:

- validate at the boundary
- parse request input before business logic
- do not trust raw request data
- keep validation schemas close to their use cases or DTO layer

## Zod integration rule

Zod validation errors must be transformed into the project’s normalized error contract.

Do not return raw Zod errors directly.

## Error contract

Use a normalized error shape such as:

```json
{
  "code": "ERROR_CODE",
  "message": "Readable fallback message",
  "details": [],
  "traceId": "optional-trace-id"
}
```

## Error hierarchy

Use a project error model that clearly distinguishes:

- validation errors
- not found errors
- conflict errors
- unauthorized/authentication errors
- forbidden errors
- precondition/business rule errors
- internal server errors

## HTTP status discipline

Use status codes intentionally.

Recommended meanings:

- `200 OK` for successful reads or normal success responses
- `201 Created` for successful creations
- `204 No Content` for successful deletes or updates where no body is needed
- `400 Bad Request` for malformed or invalid input
- `401 Unauthorized` for missing/invalid auth
- `403 Forbidden` for valid auth without permission when applicable
- `404 Not Found` for missing resources
- `409 Conflict` for concurrency/version conflicts or conflicting state
- `412 Precondition Failed` for unmet business preconditions when appropriate
- `500 Internal Server Error` for unexpected failures

Do not use status codes casually.

## Controller rules

Controllers should:

- extract input
- call validation/use cases
- map output
- return correct HTTP semantics

Controllers should not:

- contain business logic
- manually duplicate shared error handling everywhere

## Middleware rules

Use centralized middleware for:

- unknown error mapping
- app error formatting
- request context/correlation where useful
- auth/api key boundaries where applicable

## Frontend compatibility rule

Errors must be understandable for frontend consumption.

Frontend should be able to rely on:

- `code`
- `message`
- consistent response structure

## Internationalization of errors

The backend may return a readable fallback English message, but the frontend should still be able to localize by error code when desired.

Therefore:

- error codes must be stable
- messages should be understandable but not the only source of UI meaning