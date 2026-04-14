# Backend Functions Deploy Skill

## Purpose

Use this skill whenever you prepare, configure, or review the backend deployment setup for Firebase Functions v2.

## Functions model

Use Firebase Functions v2.

Mount Express inside a single exported HTTP function.

## Runtime rule

Use the project-configured runtime as source of truth.

Current decision:

- Node.js 22

## Package baseline rule

Build on top of the Firebase-generated Functions project that already exists.

Do not replace that baseline unnecessarily.

## Deployment discipline

At minimum, support a clean path for:

- build
- lint
- test
- deploy functions

## Environment rule

Keep configuration environment-driven.

Examples:

- JWT secret
- API key
- Redis connection
- frontend origin for CORS if needed

## Local development rule

Do not block backend progress on unnecessary infrastructure.

The current minimal local setup should stay compatible with the existing Functions emulator workflow.

## When to apply this skill

Use this skill whenever:

- configuring package/runtime behavior
- preparing deploy scripts
- reviewing Functions compatibility
- validating deploy readiness