# Express API — Staff Management

Install dependencies with `npm install`, copy `.env.example` to `.env`, configure the shared MySQL database, run the central migration, then start with `npm run dev`.

## Staff endpoints

All endpoints require `Authorization: Bearer <JWT>` containing `sub` and `role: "ADMIN"` claims, and use the `/api/v1` response envelope.

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/v1/staff` | Create a staff user and profile atomically. |
| `GET` | `/api/v1/staff?page=1&pageSize=20&search=ada&isActive=true` | List/search staff. |
| `GET` | `/api/v1/staff/:staffId` | Retrieve staff. |
| `PATCH` | `/api/v1/staff/:staffId` | Update permitted profile/account fields; send `{ "isActive": true|false }` to activate/deactivate. |

The service always binds values through `mysql2.execute`; user-controlled values never form SQL identifiers or SQL fragments. Creation, update, and activation changes use transactions. Passwords are bcrypt-hashed before the `users` insert/update and are never returned by the API.
