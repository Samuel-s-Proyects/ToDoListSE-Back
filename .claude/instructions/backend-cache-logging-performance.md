# Backend Cache, Logging, and Performance Instructions

## Objective

Keep the backend observable, efficient, and production-minded without turning it into a logging-heavy or infrastructure-heavy system.

## Logging philosophy

Log with intention.

The backend must be well logged, but not noisy.

Logs should help answer:

- did a process start?
- did it finish?
- did it fail?
- what request or trace caused the issue?

## Logging rules

Prefer structured logging.

Do not spam logs for every trivial step.

Recommended log categories:

- startup / initialization
- important request lifecycle events where useful
- validation failures when meaningful
- business flow completion for critical operations
- warnings
- errors

Do not log:

- secrets
- tokens
- sensitive raw payloads unless sanitized
- excessive low-value debug noise in normal flows

## Request correlation

Introduce a request trace identifier / correlation id where practical.

Use it to connect logs and error responses in meaningful flows.

## Error logging

Every unexpected error should be logged with enough context to diagnose it.

Expected business errors do not need noisy stack traces if they are already controlled.

## Try/catch discipline

Use try/catch intentionally.

Rules:

- do not wrap everything blindly
- catch at useful boundaries
- convert unknown errors into normalized app errors
- keep error handling centralized when possible
- avoid duplicated try/catch logic in every controller if middleware can solve it better

## Cache role

Use Redis only where it makes clear sense.

For this project:

- categories are a good cache candidate
- tasks are not the first cache target

## Cache strategy

Use **cache-aside**.

Pattern:

- attempt Redis read
- on miss, read from Firestore
- store in Redis with TTL
- return data
- invalidate relevant cache on writes

## Cache resilience

Redis must be optional, not a single point of failure.

If Redis fails:

- the API should still function using Firestore
- log the issue appropriately
- do not break core business behavior just because cache is unavailable

## Performance rules

- reuse global clients where appropriate
- avoid unnecessary heavy work per request
- keep infrastructure initialization centralized
- avoid wasteful query patterns
- keep payloads and responses deliberate

## Runtime discipline

Treat the code-defined runtime options as the source of truth.

Do not rely on manual cloud-side changes as a normal practice.