# System Architecture

## Overview

```text
React + Vite SPA
       |
       | VITE_API_BASE_URL (one selected backend only)
       v
 +-------------+                 +-------------+
 | Express API |       OR        | FastAPI API |
 +------+------+                 +------+------+ 
        |                               |
        +---------------+---------------+
                        v
                 Shared MySQL database
                        ^
                        |
             Central migration project
```

The client selects exactly one base URL at build/runtime configuration, for example `VITE_API_BASE_URL=http://localhost:3000/api/v1` or `http://localhost:8000/api/v1`. Axios has one configured client; it never fan-outs a request to both services.

## Repository layout

```text
.
├── apps/
│   ├── web/                         # React + Vite SPA
│   │   ├── src/{api,components,features,hooks,pages,routes,styles}
│   │   └── .env.example
│   ├── api-express/
│   │   └── src/{config,controllers,services,repositories,middleware,validators,routers}
│   └── api-fastapi/
│       └── app/{api,core,models,schemas,services,repositories,dependencies}
├── database/
│   ├── migrations/                  # Only schema authority
│   ├── seeds/
│   └── scripts/
├── contracts/
│   ├── openapi.yaml                 # Canonical API specification
│   └── examples/
├── tests/
│   ├── contract/                    # Run unchanged against each API
│   └── integration/
├── docs/
└── docker-compose.yml               # Local MySQL and optional app services
```

## Backend layering

Both backends use the same conceptual layers: route/controller, authentication and authorization middleware/dependencies, request validation, service/business rules, repository/data access, and transaction boundary. Routes must be thin; business policy belongs in services so parity is easier to review and test.

Express uses `mysql2` with parameterized SQL and explicit transactions. FastAPI uses SQLAlchemy sessions and Pydantic schemas. Their implementation styles differ, but they implement the same canonical OpenAPI contract and database invariants.

## Key technical decisions

| Decision | Why it matters |
| --- | --- |
| Canonical OpenAPI file | Prevents endpoint drift; generate/verify client types and contract tests from one definition. |
| Central SQL migrations | Avoids two ORM migration histories competing to modify the same database. Choose one migration tool (recommended: Flyway) and do not run Alembic or Sequelize migrations against production. |
| Database constraints plus service validation | Constraints protect integrity even if a future script or backend has a bug; services produce useful API errors before a constraint fails. |
| JWT access + rotated refresh tokens | Keeps normal API calls stateless while allowing logout/revocation and limiting token theft impact. |
| RBAC middleware/dependencies | Every protected route declares permitted roles; ownership checks further restrict staff data to themselves. |
| Contract test matrix | The same tests execute once with Express and once with FastAPI, proving equivalent observable behavior. |

## Security model

- Use HTTPS outside local development, CORS allowlists, secure headers, rate limits on authentication endpoints, and request-size limits.
- Store password hashes with bcrypt (a compatible bcrypt cost factor is configured in both services).
- Sign JWTs using an environment-provided asymmetric key pair where possible; include subject, role, issued/expiry, token ID, and issuer/audience claims.
- Store only a hash of refresh tokens in `refresh_tokens`; rotate it at each refresh and revoke on logout/password reset.
- Use parameterized queries/SQLAlchemy bindings exclusively. Never construct SQL with user input.
- Store uploaded source files outside the public web root; scan/validate before accepting and retain only metadata in MySQL.

## Response and error convention

Successful responses use `{ "success": true, "data": ..., "meta": ... }`. Failures use `{ "success": false, "error": { "code": "...", "message": "...", "details": [...] } }`. The exact endpoint catalogue is in [api-contract.md](api-contract.md).

## Observability and deployment

Each API emits structured logs with request IDs and exposes `/health` and `/ready`. Do not log passwords, JWTs, or raw upload contents. Run migration deployment as a separate release step before deploying compatible API versions. A blue/green or rolling deployment must tolerate the current and immediately previous application version during schema expansion.
