# Backend Categories Feature Skill

## Purpose

Use this skill whenever you implement or modify backend behavior for categories.

## Core responsibility

Categories are an approved enhancement and also a practical cache target.

## Required capabilities

- list categories
- create category
- update category
- delete category
- support task/category integration

## Cache rule

Categories are a strong candidate for cache-aside Redis behavior.

Use explicit invalidation on writes.

## Query rule

Keep category access simple, stable, and cache-friendly.

## When to apply this skill

Use this skill whenever:

- implementing category endpoints
- integrating categories into tasks
- adding Redis-backed category caching