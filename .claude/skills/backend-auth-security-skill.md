# Backend Auth and Security Skill

## Purpose

Use this skill whenever you implement authentication, token handling, API key validation, CORS, or secret management.

## Auth model

Use JWT for authenticated communication.

This project does not require refresh tokens.

Keep the auth model simple and robust.

## API key model

Use a global API key requirement where defined by the project.

Recommended header:

- `x-api-key`

## Middleware rule

Security boundaries should be enforced through centralized middleware or equivalent abstractions where possible.

Typical responsibilities:

- API key validation
- JWT validation
- auth context population

## Secrets rule

Never hardcode:

- JWT secrets
- API keys
- Redis credentials
- production-only values

Use environment-driven configuration.

## Safe error rule

Do not expose sensitive internals in auth/security errors.

Responses should remain controlled and normalized.

## CORS rule

Configure CORS deliberately.

Prefer a functional and reasonably restrictive configuration aligned with actual frontend origin usage.

## Logging rule

Never log:

- raw JWTs
- secrets
- API keys
- unsanitized sensitive payloads

## When to apply this skill

Use this skill whenever:

- implementing auth middleware
- issuing or validating JWTs
- validating API keys
- configuring CORS
- reviewing secrets handling