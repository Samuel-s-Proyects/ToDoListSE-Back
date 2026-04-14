# Backend Testing and Quality Skill

## Purpose

Use this skill whenever you add backend functionality, refactor code, or review whether a backend task is actually complete.

## Testing standard

Use **Jest** as the backend testing standard.

## Testing priorities

Prioritize tests for:

- use cases
- validation behavior
- auth/security logic
- critical repository behavior where meaningful
- important API flows
- normalized error behavior

Do not optimize for test count alone.

Test meaningful behavior.

## Architecture review checklist

Before considering a task done, verify:

- feature boundaries respected
- controllers remain thin
- use cases are focused
- repositories isolate persistence
- infrastructure stays in infrastructure

## Data review checklist

Verify:

- Firestore access isolated properly
- queries are deliberate and efficient
- pagination is cursor-based where required
- indexes are considered where needed
- cache use is justified

## Validation/error review checklist

Verify:

- input validated
- Zod errors normalized correctly
- app errors mapped consistently
- status codes intentional

## Security review checklist

Verify:

- JWT/API key handled correctly
- secrets not hardcoded
- CORS configured deliberately
- no sensitive logs or leaks

## Logging review checklist

Verify:

- useful logs exist for key flows
- no excessive noise
- no sensitive data leakage
- trace/correlation approach remains coherent

## Definition of Done

A backend task is done only if:

- it works
- it respects architecture
- it validates input correctly
- it returns correct HTTP semantics
- it respects security rules
- it handles errors predictably
- it logs useful operational context
- it includes meaningful tests
- it avoids unnecessary complexity

## When to apply this skill

Use this skill whenever:

- implementing backend features
- reviewing test scope
- checking whether a backend task is truly complete