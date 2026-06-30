# 2. Use in-memory store for user data

**Date:** 2026-06-30

## Context

User data must be stored somewhere. Options: in-memory `Map`, SQLite (via `better-sqlite3`), or a JSON file.

## Decision

Use an in-memory `Map<string, User>`.

- Simplest setup — no database driver, no file I/O, no migrations
- Satisfies the requirement for a prototype or demo
- Data model is trivial (username + password hash)

## Consequences

- **No persistence** — all data is lost on server restart
- Not suitable for production — swap for SQLite or PostgreSQL when needed
- The `store.ts` module encapsulates storage, so swapping the implementation doesn't affect route handlers
