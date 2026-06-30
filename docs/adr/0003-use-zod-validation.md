# 3. Use Zod for request validation

**Date:** 2026-06-30

## Context

Request bodies need validation (required fields, minimum lengths, types). Options: manual checks, Zod, Joi, or class-validator.

## Decision

Use Zod.

- Zod infers TypeScript types from schemas — no duplicate type definitions
- Composable schemas with clear error messages
- More modern and actively maintained than Joi
- `safeParse` pattern fits nicely with our error handling (no try/catch for validation)

## Consequences

- Zod v4 has a different API from v3 (no `required_error` on `z.string()`) — developers must check the version
- Schema files are separate from route handlers, making them reusable and testable independently
