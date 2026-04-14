# Backend Redis Cache Skill

## Purpose

Use this skill whenever you implement or review cache behavior in the backend.

The goal is to use Redis in a useful, low-risk, challenge-appropriate way.

## Cache role

Redis is an optional cache layer.

Firestore remains the source of truth.

## Primary cache targets

For this project, Redis should primarily support:

- categories
- stable catalog-like data
- read-heavy, low-volatility responses

Do not prioritize caching tasks or highly mutable transactional data.

## Cache strategy

Use **cache-aside**.

Pattern:

- try Redis read
- on cache miss, read Firestore
- store in Redis with TTL
- return data
- invalidate relevant cache on writes

## Cache resilience rule

Redis must never become a hard dependency for core correctness.

If Redis fails:

- the API should continue using Firestore
- the failure should be logged appropriately
- business logic must still work

## Adapter rule

Keep Redis behind an infrastructure adapter or cache port.

Do not spread raw Redis commands across unrelated layers.

## Keys and invalidation rule

Use deliberate cache keys.

Keep invalidation tied to the actual write flows that change cached data.

Do not create random TTL-only cache behavior for important catalogs if explicit invalidation is easy and safer.

## Security rule

Redis connection details must come from environment configuration.

Never hardcode real Redis credentials.

## When to apply this skill

Use this skill whenever:

- implementing categories caching
- creating cache adapters/ports
- reviewing cache invalidation behavior
- deciding whether something should or should not be cached