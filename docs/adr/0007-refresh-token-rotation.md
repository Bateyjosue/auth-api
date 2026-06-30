# 7. Refresh token rotation with httpOnly cookie

**Date:** 2026-06-30

## Context

Access tokens have a 15-minute expiry. Without a refresh mechanism, users are logged out every 15 minutes with no warning. The client would need to re-prompt for credentials.

## Decision

Issue a refresh token alongside the access token:

- **Access token**: returned in JSON body, held in memory by the client, 15min expiry
- **Refresh token**: stored server-side in memory, delivered as an httpOnly cookie, 7-day expiry
- **Rotation**: each use of a refresh token consumes it and issues a new one. Old tokens become immediately invalid — a leaked token is useless after the first refresh
- **Cookie path**: restricted to `/api/refresh` so the browser only sends it when actually refreshing
- **Logout**: deletes the refresh token from the server store and clears the cookie

## Consequences

- Users stay logged in across page reloads as long as the refresh cookie is valid
- httpOnly + sameSite=strict prevents XSS and CSRF attacks on the refresh endpoint
- Token rotation means a stolen refresh token has a very short window of usefulness
- The client must explicitly call `/api/refresh` before the access token expires (typically at 14 minutes, or on 401)
- Refresh tokens are lost on server restart (in-memory store) — clients just get a 401 and redirect to login
