# Backend Extra Recommendations

## Purpose

These are important backend recommendations that improve the final quality of the solution without requiring unnecessary complexity.

## Strongly recommended practices

### 1. Correlation / trace id

Add a request trace id where practical.

Benefits:

- better error diagnosis
- better log correlation
- easier frontend-backend debugging

### 2. Idempotency mindset

For operations that may be retried or repeated, think about whether repeated calls should remain safe.

This is especially helpful for create/confirm-like flows when the same request may happen twice.

### 3. Stable response contracts

Keep success and error contracts consistent.

Do not vary payload shapes casually across endpoints.

### 4. Sanitized logging

Log enough context to diagnose issues, but always sanitize what could be sensitive.

### 5. Runtime-safe initialization

Keep infrastructure client initialization centralized and reusable.

Examples:

- Firestore admin
- Redis client
- config loading

### 6. Explicit preconditions

When a use case depends on a business precondition, fail explicitly with a predictable app error instead of vague generic errors.

### 7. Query-aware data modeling

Model Firestore with query needs in mind from the start, not only with entity purity in mind.

### 8. Repository contract clarity

Repository interfaces should express intent clearly.

Avoid repository methods that are too generic and become hard to reason about.

### 9. Minimal but useful audit trail

For important operations such as task updates, consider whether a small audit/event trail adds meaningful value.

### 10. Challenge-first scope control

Do not add advanced infrastructure or patterns unless they clearly improve the challenge outcome.

Prefer a polished, disciplined backend over an oversized one.