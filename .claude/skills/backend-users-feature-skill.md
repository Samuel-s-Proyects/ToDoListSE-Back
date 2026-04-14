# Backend Users Feature Skill

## Purpose

Use this skill whenever you implement or modify backend behavior for users.

## Core responsibility

Support the challenge-aligned user existence and creation flow.

## Required capabilities

- find user by email
- create user
- support the login/create-user flow used by the frontend

## Modeling guidance

Keep user modeling simple and challenge-appropriate.

Use clear identity fields and normalization rules, especially for email handling.

## Validation guidance

Validate user input explicitly.

Normalize email values consistently.

## Use-case rule

Keep user flows behind clear use cases such as:

- find user by email
- create user
- login/issue token if that responsibility stays here

## When to apply this skill

Use this skill whenever:

- implementing user endpoints
- normalizing email behavior
- supporting auth-related user lookup/creation flows