# Backend Deploy and Functions Instructions

## Objective

Prepare the backend to run cleanly on Firebase Functions v2 with practical deployment discipline.

## Functions model

Use Firebase Functions v2 as the hosting model.

Use Express mounted on a single exported HTTP function.

## Runtime rule

Use the configured project runtime as the source of truth.

Current project decision:

- Node.js 22

## Package baseline

Use the Firebase-generated Functions project as the base.

Build on top of it instead of replacing it unnecessarily.

## Deployment discipline

Keep deployment practical.

At minimum support:

- build
- lint
- test
- deploy functions

## Environment discipline

Keep environment-sensitive values configurable.

Examples:

- API key
- JWT secret
- Redis connection
- frontend origin if needed for CORS

## Local development discipline

The backend should be able to compile and run with the current minimal Functions emulator setup.

Do not block progress on unnecessary infrastructure before core backend code is ready.

## Firebase alignment

Keep the backend implementation compatible with the existing Firebase Functions project setup already initialized in the repository.