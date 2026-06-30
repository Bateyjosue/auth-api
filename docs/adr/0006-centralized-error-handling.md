# 6. Centralized error handling

**Date:** 2026-06-30

## Context

Route handlers need to report errors consistently. Without a unified approach, every handler writes its own `res.status().json()` + `return` pattern, which is repetitive and easy to get wrong.

## Decision

Implement three pieces that work together:

1. **`AppError`** — a custom error class carrying a `statusCode`. Routes throw `new AppError(400, 'message')` instead of manually sending responses.
2. **`asyncHandler`** — wraps async route handlers so thrown errors are caught and forwarded to Express via `next(err)` instead of causing unhandled promise rejections.
3. **`errorHandler`** — Express error middleware (registered last in the pipeline) that catches everything, returns consistent `{ error: "..." }` JSON, and logs unhandled errors to console.

## Consequences

- Route handlers are cleaner — validation errors are thrown, not responded to inline
- Unknown errors (crashes, type errors) are caught and return 500 instead of killing the process
- The global handler is the single place to add error reporting (Sentry, etc.) later
- Synchronous middleware (like `validate`) can throw `AppError` directly; Express catches sync throws automatically
