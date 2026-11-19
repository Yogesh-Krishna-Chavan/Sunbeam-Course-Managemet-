# FastAPI — Staff Management

This API is the Python implementation of the same `/api/v1/staff` contract as `apps/api-express`. It uses the central MySQL migration in `database/migrations`; it does not own schema migrations.

## Setup

Create a virtual environment, install the project with its test extra, copy `.env.example` to `.env`, and supply the same shared MySQL database/JWT values used by Express. The application loads this local `.env` file automatically.

```bash
python3 -m venv .venv
.venv/bin/pip install -e '.[test]'
.venv/bin/uvicorn app.main:app --reload --port 8000
.venv/bin/pytest
```

If a MySQL password contains `@`, encode it as `%40` in `DATABASE_URL`.

## Parity rules

- Endpoints, pagination, success envelope, and error envelope match Express.
- JWTs use the same HS256 secret, issuer, audience, `sub`, and `role` claims.
- All staff endpoints require `ADMIN`.
- SQLAlchemy targets the same `roles`, `users`, and `staff` tables. Passwords are bcrypt hashes; no plaintext password is persisted or returned.
- Sessions commit creation/update atomically; database uniqueness conflicts map to `409 DUPLICATE_RESOURCE`.
