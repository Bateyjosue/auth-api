# 1. Use Express with TypeScript

**Date:** 2026-06-30

## Context

We needed to build a JWT auth API. Choices included Express, Fastify, Hono, and raw Node.js `http`.

## Decision

Use Express with TypeScript.

- Express is the most widely adopted Node.js framework — any Node developer can work on this project
- TypeScript adds type safety with minimal overhead via `tsx` for dev and `tsc` for builds
- Rich ecosystem of middleware and type definitions

## Consequences

- Type definitions must be maintained for request/response shapes
- Express' callback-based middleware model requires `asyncHandler` wrappers for async error propagation
