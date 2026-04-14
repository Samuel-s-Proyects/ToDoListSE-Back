# Backend Auth and Security Instructions

## Objective

Keep backend communication secure, explicit, and challenge-appropriate.

## Auth model

Use JWT for authenticated communication.

This project does not require refresh tokens.

Keep auth simple and correct.

## API key model

Use a global API key requirement across endpoints as defined by the project.

Recommended header:

- `x-api-key`

## Security rules

- never hardcode secrets
- use environment configuration for JWT secret and API key
- validate auth at the proper middleware boundary
- validate API key centrally
- avoid leaking sensitive implementation details in errors

## Login flow

The project’s visible product flow is email-based according to the challenge.

Backend should support the challenge-aligned auth workflow and token issuance behavior needed by the frontend.

## Middleware boundaries

Use middleware or equivalent abstractions for:

- API key validation
- JWT validation
- request auth context population

Keep these concerns out of feature use cases when possible.

## Secret handling

Use environment-driven configuration.

Examples:

- JWT secret
- API key
- Redis URL

Never commit real secrets to source control.

## Safe logging rule

Do not log:

- raw JWTs
- secrets
- API keys
- highly sensitive payload fields

## CORS

Configure CORS deliberately.

Prefer a functional and reasonably restrictive setup aligned with the real frontend origin strategy.