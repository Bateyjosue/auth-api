# 4. Use Scalar for API documentation

**Date:** 2026-06-30

## Context

The API needs interactive documentation for developers. Options: Swagger UI, Redoc, Scalar, or a custom solution.

## Decision

Use Scalar with a manually authored `openapi.yaml` spec.

- Scalar renders faster and looks more modern than Swagger UI
- CDN-hosted — no additional npm dependency (one `<script>` tag)
- Manual `openapi.yaml` is the canonical spec; no code annotations to maintain or drift from
- The spec is served alongside the UI so it stays in sync

## Consequences

- The `openapi.yaml` must be manually updated when endpoints change
- Spec validation is done by the author — no auto-generation from code
- The spec doubles as a machine-readable contract (consumable by code generators)
