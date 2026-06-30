# 8. API security measures

**Date:** 2026-06-30

## Context

The API needs baseline security protections beyond authentication: brute-force mitigation, HTTP security headers, request size limits, and safe defaults.

## Decisions

### Rate limiting
Applied at two levels via `express-rate-limit`:
- **Global**: 100 requests per 15 minutes per IP — prevents abuse of any endpoint
- **Auth endpoints** (`/login`, `/register`): 10 attempts per 15 minutes per IP — mitigates credential stuffing and brute-force attacks
- Uses standard `RateLimit-*` headers so clients know their remaining budget

### Helmet
Sets 15 security-related HTTP headers via the `helmet` middleware:
- `Content-Security-Policy` — restricts resource loading to same-origin
- `X-Frame-Options: SAMEORIGIN` — prevents clickjacking
- `X-Content-Type-Options: nosniff` — prevents MIME sniffing
- `Strict-Transport-Security` — enforces HTTPS (once behind a proxy)
- And others (XSS filter, referrer policy, etc.)

### Payload size limit
Express JSON body parser limited to 10kb — prevents memory exhaustion attacks via oversized request bodies. Returns 413 when exceeded.

### JWT_SECRET validation
On startup, if `JWT_SECRET` is not set in the environment, a warning is logged. The default fallback (`dev-secret-change-in-production`) is safe only for local development.

## Consequences

- Brute-force attacks on login are slowed to 10 attempts per 15 minutes per IP
- Common web vulnerabilities (clickjacking, MIME sniffing, XSS) are mitigated by HTTP headers
- Request bodies larger than 10kb are rejected before reaching route handlers
- Deploying without setting `JWT_SECRET` produces a visible warning — easy to catch in CI/CD logs
- Rate limits are per-IP; behind a reverse proxy, trust the proxy's IP header via `app.set('trust proxy', 1)`
