# REST API Contract

## Contract rules

Base path: `/api/v1`. JSON uses camelCase. Dates use `YYYY-MM-DD`; timestamps use ISO-8601 UTC. Both backends publish this contract and return the same status codes and envelopes.

```json
{ "success": true, "data": {}, "meta": { "requestId": "..." } }
```

```json
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "Invalid request.", "details": [{ "field": "email", "message": "Must be a valid email." }] } }
```

Collections place pagination in `meta`: `page`, `pageSize`, `total`, and `totalPages`. List filtering and sorting must be whitelisted per endpoint.

## Status-code policy

| Status | Meaning |
| --- | --- |
| 200 | Successful read, update, action, or report. |
| 201 | Resource created. |
| 204 | Resource deleted/archived where no response body is useful. |
| 400 | Malformed request or invalid state transition. |
| 401 | Missing, expired, or invalid authentication. |
| 403 | Authenticated but insufficient role or ownership. |
| 404 | Resource absent or deliberately not visible to caller. |
| 409 | Uniqueness, schedule conflict, or optimistic-lock conflict. |
| 413 | Upload exceeds configured limit. |
| 415 | Unsupported upload content type. |
| 422 | Well-formed request fails field/business validation. |
| 429 | Rate limit exceeded. |
| 500 | Unexpected server error; internal detail is never exposed. |

## Endpoint catalogue

| Method and path | Roles | Purpose |
| --- | --- | --- |
| `POST /auth/login` | Public | Issue access and refresh tokens. |
| `POST /auth/logout` | Authenticated | Client-side sign-out acknowledgement; client discards its access token. |
| `GET /auth/me` | Admin, Staff | Current user/profile. |
| `GET, POST /staff` | Admin | List/create staff. |
| `GET, PATCH, DELETE /staff/{staffId}` | Admin | Read/update/delete staff. Delete is blocked when assignments or daily logs exist. |
| `GET, POST /courses` | Admin | List/create courses. |
| `GET, PATCH, DELETE /courses/{courseId}` | Admin | Read/update/delete course. Delete is blocked when modules or staff assignments exist. |
| `GET, POST /courses/{courseId}/modules` | Admin | List/create modules in course. |
| `GET, PATCH, DELETE /modules/{moduleId}` | Admin | Read/update/delete module. Delete is blocked when staff assignments exist. |
| `GET, POST /assignments` | Admin | List/create staff assignment. |
| `PATCH, DELETE /assignments/{assignmentId}` | Admin | Update/delete assignment. Delete is blocked when schedules exist. |
| `GET, POST /schedules` | Admin | List/create schedule session. |
| `GET, PATCH, DELETE /schedules/{scheduleId}` | Admin | Read/update/cancel schedule. |
| `POST /schedule-imports` | Admin | Upload workbook and create import job. |
| `GET /schedule-imports/{importId}` | Admin | Import summary and row validation details. |
| `POST /schedule-imports/{importId}/validate` | Admin | Re-run validation after parsed upload. |
| `POST /schedule-imports/{importId}/commit` | Admin | Transactionally create schedules from valid rows. |
| `GET /dashboard` | Admin, Staff | Role-specific summary; staff scope is self only. |
| `GET /me/assignments` | Staff | Current user's course/module assignments. |
| `GET /me/schedules` | Staff | Current user's schedule, filterable by date. |
| `GET /me/today` | Staff | Today's scheduled work and log state. |
| `GET, POST /daily-logs` | Admin, Staff | Admin lists all; staff lists/creates own logs. |
| `GET, PATCH, DELETE /daily-logs/{logId}` | Admin, Staff | Staff ownership/eligibility enforced; admin read only unless future policy adds correction. |
| `POST /daily-logs/{logId}/submit` | Staff | Submit eligible draft/rejected log. |
| `POST /daily-logs/{logId}/resubmit` | Staff | Alias with explicit rejected-state requirement; optional if submit handles it. |
| `POST /daily-logs/{logId}/approve` | Admin | Approve a submitted log. |
| `POST /daily-logs/{logId}/reject` | Admin | Reject a submitted log; body requires non-empty `remark`. |
| `POST /daily-logs/{logId}/attachments` | Staff | Upload attachment for eligible own log. |
| `GET /reports/workload` | Admin | Planned/actual hours by staff and period. |
| `GET /reports/course-tracking` | Admin | Module/course planned vs delivered progress. |
| `GET /reports/pending-logs` | Admin | Expected/missing/submitted-unreviewed logs. |
| `GET /reports/completion` | Admin | Completion by course/module/staff/date range. |
| `GET /health`, `GET /ready` | Public/internal | Liveness and dependency readiness. |

## Important request shapes

`POST /daily-logs` accepts `scheduleId`, `workDate`, `actualHours`, `workDescription`, and optional `version`. Updates require `version`; a mismatch returns `409 CONFLICT`.

`POST /daily-logs/{logId}/reject` accepts `{ "remark": "Please add the delivered topics." , "version": 3 }`. Approval/rejection both check current status is `SUBMITTED` and append review events.

`POST /schedule-imports` is `multipart/form-data` with one `file` field. The response is `201` with an import ID, then clients request validation results before calling commit. `commit` returns `409` if any selected row is no longer valid, and creates all selected schedules in one transaction.

## Authorization matrix

Staff identifiers in URL paths never grant staff access to another person’s records. For staff callers, APIs derive identity from JWT subject and reject mismatched resources with `403` or privacy-preserving `404` per endpoint. Admins have coordinator-wide access.

The canonical machine-readable version should be maintained as `contracts/openapi.yaml`; this document is its human-readable companion.
