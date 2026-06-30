# 9. Email-based authentication

**Date:** 2026-06-30

## Context

The API originally used username + password for authentication. Usernames are an additional thing for users to remember and don't provide a natural uniqueness constraint.

## Decision

Use email as the primary user identifier instead of username.

- Email is universally unique by nature — no need to enforce both email and username uniqueness
- Users already know their email — one less credential to remember
- Zod's `.email()` validator provides built-in format validation
- The JWT payload, profile endpoint, and all store operations use email as the identity field

## Consequences

- Login flow is simpler: email + password, no username
- Profile response changed from `{ "username": "..." }` to `{ "email": "..." }`
- All existing tokens and refresh tokens carrying `username` are invalidated by this change
- Future features (password reset, email verification) are easier to add since email is already the primary key
