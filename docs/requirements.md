# Requirements

## Overview

A simple Node.js REST API that uses JWT for authentication.

## Endpoints

### POST /register
- Create a new user with a username and securely hashed password
- Reject duplicate usernames
- Validate username (min 3 chars) and password (min 6 chars)

### POST /login
- Authenticate a user and return a JWT
- Token expiration: 15 minutes
- Return consistent error messages for invalid credentials (don't reveal whether username or password was wrong)

### GET /profile
- Protected route requiring valid JWT in `Authorization: Bearer <token>` header
- Return the authenticated user's information

## Key requirements

| # | Requirement | Implemented |
|---|-------------|-------------|
| 1 | Use Express or similar Node.js web framework | Express |
| 2 | Hash passwords using bcrypt | bcryptjs, 10 salt rounds |
| 3 | Create and verify JWTs with reasonable expiration (15 min) | jsonwebtoken, 15m expiry |
| 4 | In-memory store, SQLite, or JSON file for user data | In-memory Map |
| 5 | Request validation | Zod schemas |
| 6 | Centralized error handling | AppError + global error handler |
| 7 | Structured logging | Custom logger with levels |
| 8 | Interactive API docs | OpenAPI 3.1 + Scalar |
