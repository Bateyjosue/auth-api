# Auth API

A minimal JWT authentication API built with Express and TypeScript.

See [`docs/`](./docs/) for requirements, architecture decisions, and project specs.

## Stack

| Layer | Choice |
|-------|--------|
| Runtime | Node.js 22 |
| Framework | Express |
| Language | TypeScript |
| Auth | bcryptjs + jsonwebtoken |
| Validation | Zod |
| Docs | OpenAPI 3.1 + Scalar |

## Quick start

```bash
npm install
npm run dev
```

Server starts at `http://localhost:3000`. Open it in a browser for interactive docs.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with hot reload |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled `dist/index.js` |

## Environment variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Server port |
| `JWT_SECRET` | `dev-secret-change-in-production` | Secret for signing tokens |
| `LOG_LEVEL` | `debug` | One of: `debug`, `info`, `warn`, `error` |

## API

Three endpoints — full docs at `http://localhost:3000`:

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/register` | — | Create account (email + password) |
| POST | `/login` | — | Returns JWT token (15 min expiry) |
| GET | `/profile` | Bearer token | Returns authenticated email |

## Project structure

```
src/
├── index.ts              # Server setup, mounts routes + middleware
├── types.ts              # Shared interfaces
├── store.ts              # In-memory user storage
├── logger.ts             # Structured logger (colored, leveled)
├── schemas/
│   └── auth.ts           # Zod validation schemas
├── middleware/
│   ├── auth.ts           # JWT verification guard
│   ├── validate.ts       # Generic Zod validation middleware
│   ├── errorHandler.ts   # AppError + asyncHandler + global error handler
│   └── requestLogger.ts  # Per-request logging with duration
└── routes/
    ├── auth.ts           # register, login, profile handlers
    └── docs.ts           # OpenAPI spec + Scalar UI
```
