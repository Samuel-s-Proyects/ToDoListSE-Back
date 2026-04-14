# Backend Validation, Errors, and HTTP Skill

## Purpose

Use this skill whenever you validate input, define API responses, handle errors, or choose HTTP status codes.

## Validation standard

Use **Zod** for input validation.

Rules:

- validate at the boundary
- parse request input before business logic
- keep schemas close to the DTO/use-case layer
- do not trust raw request input

## Zod error mapping rule

Do not return raw Zod errors.

Convert validation failures into the project’s normalized error contract.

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

## Error hierarchy rule

Clearly distinguish between:

- validation errors
- not found errors
- unauthorized errors
- forbidden errors
- conflict errors
- precondition/business rule errors
- unexpected internal errors

## HTTP status rule

Use status codes intentionally.

Recommended guidance:

- `200` for successful reads and regular success responses
- `201` for successful creations
- `204` for successful no-body updates/deletes when appropriate
- `400` for invalid or malformed input
- `401` for missing/invalid authentication
- `403` for forbidden access where applicable
- `404` for missing resources
- `409` for conflicts such as stale version/state conflicts
- `412` for unmet business preconditions where appropriate
- `500` for unexpected failures

## Controller rule

Controllers should:

- extract input
- validate input
- call use cases
- map outputs to HTTP responses

Controllers should not:

- implement business logic
- duplicate shared error handling everywhere

## Middleware rule

Centralize shared error formatting and unknown error mapping in middleware.

## Frontend compatibility rule

Frontend should be able to rely on:

- stable error `code`
- readable fallback `message`
- consistent structure

## When to apply this skill

Use this skill whenever:

- creating DTO validation
- implementing controllers
- deciding status codes
- building error middleware
- reviewing API contract consistency