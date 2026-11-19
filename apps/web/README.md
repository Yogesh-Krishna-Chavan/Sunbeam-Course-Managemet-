# Sunbeam web frontend

This is the React + Vite frontend. It uses one backend at a time through
`VITE_API_BASE_URL`; the React code is identical for Express and FastAPI.

## Run it

```bash
cd apps/web
cp .env.example .env
npm install
npm run dev
```

Choose the backend in `.env`:

```env
# Express (its current default port)
VITE_API_BASE_URL=http://localhost:3000/api/v1

# Or FastAPI
# VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Open the URL shown by Vite (normally `http://localhost:5173`) and sign in with
an administrator account.

## Current staff API mapping

The existing backends use the following contract. The frontend deliberately
uses it rather than the older examples in the task brief:

| Feature | Existing API |
| --- | --- |
| List/filter/search | `GET /staff?page=&pageSize=&search=&isActive=` |
| Create | `POST /staff` |
| Details | `GET /staff/:staffId` |
| Edit | `PATCH /staff/:staffId` |
| Activate/deactivate | `PATCH /staff/:staffId` with `{ "isActive": true/false }` |

The backend assigns the `STAFF` role during creation. The form therefore does
not allow role selection. Password confirmation is validated only in the
browser and is never sent to the API.

## Implemented pages

- Admin: staff management, courses, course modules, assignments, schedules,
  schedule imports, daily-log verification, and reports.
- Staff: workspace/dashboard and daily logs.

## Browser compatibility requirement

Both APIs allow `http://localhost:5173` by default. To allow another frontend
origin, add a comma-separated list to each backend's `.env` file:

```env
CORS_ORIGINS=http://localhost:5173
```

Restart the selected backend after changing this value.
