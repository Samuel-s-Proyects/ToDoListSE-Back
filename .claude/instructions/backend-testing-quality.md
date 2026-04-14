# Backend Testing and Quality Instructions

## Objective

Ensure the backend is reliable, testable, and maintainable.

## Testing stack

Use **Jest** as the backend testing standard.

## Testing priorities

Prioritize tests for:

- use cases
- validation behavior
- auth/security boundaries
- important repository behavior where meaningful
- critical API flows
- normalized error behavior

Do not optimize for test count alone.

Test meaningful behavior.

## Backend quality rules

Before considering a backend task done, verify:

### Architecture

- feature boundaries respected
- no business logic in controllers
- repositories used as ports
- infrastructure isolated properly

### Validation and errors

- input validated
- errors normalized
- status codes intentional
- unknown errors mapped correctly

### Data and queries

- Firestore access isolated in repositories
- queries are deliberate and efficient
- pagination/search behavior consistent
- indexes considered where needed

### Security

- JWT/API key handled properly
- secrets not hardcoded
- CORS and auth boundaries handled intentionally

### Logging

- important success/failure paths logged
- no excessive noise
- no sensitive data leaked

### Testing

- meaningful tests added
- critical logic covered

## Definition of Done

A backend task is done only if:

- it works
- it respects architecture
- it validates inputs correctly
- it returns correct HTTP semantics
- it respects security rules
- it handles errors predictably
- it includes appropriate tests
- it avoids unnecessary complexity