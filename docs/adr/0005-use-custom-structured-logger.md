# 5. Use custom structured logger

**Date:** 2026-06-30

## Context

The app needs logging for debugging, monitoring, and request tracking. Options: `console.log`, a library like `pino` or `winston`, or a custom logger.

## Decision

Write a minimal custom logger instead of adding a logging library.

- The requirements are simple: leveled output, timestamps, color-coding, structured key=value data
- A custom implementation is ~40 lines and has zero dependencies
- The interface (`logger.info/warn/error/debug`) mirrors popular libraries, so switching to `pino` later requires only changing one file
- A `requestLogger` Express middleware captures method, path, status, duration, and IP for every request

## Consequences

- No log rotation, no transports, no JSON output — add these if the app grows
- `LOG_LEVEL` env var controls verbosity; errors go to stderr, everything else to stdout
- The logger is intentionally simple — if you need file output or log shipping, swap it for `pino`
