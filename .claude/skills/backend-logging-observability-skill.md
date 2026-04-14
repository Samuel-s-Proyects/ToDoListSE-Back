# Backend Logging and Observability Skill

## Purpose

Use this skill whenever you add logging, review backend visibility, or decide how to observe request and error behavior.

## Logging philosophy

Log with intention.

The backend should be well logged, but not noisy.

Logs should help answer:

- did an important process start?
- did it finish?
- did it fail?
- which request/trace did it belong to?

## Logging rules

Prefer structured logs.

Good log targets:

- startup/init milestones
- critical request lifecycle events where useful
- important business completions
- warnings
- unexpected errors

Avoid:

- excessive debug noise in normal flows
- logging secrets/tokens
- dumping raw sensitive payloads

## Error logging rule

Unexpected errors should include enough context for diagnosis.

Controlled expected business errors do not need noisy stack logging every time.

## Correlation rule

Use a request trace id / correlation id where practical.

Use it to connect logs and error responses meaningfully.

## Completion logging rule

For important operations, it is useful to log completion, not just failure.

The goal is to know whether something started, succeeded, or failed.

## When to apply this skill

Use this skill whenever:

- implementing logger helpers
- deciding what to log in use cases/controllers
- handling request trace ids
- reviewing backend observability quality