# Development Roadmap and Implementation Backlog

## Delivery phases

### Phase 0 — Architecture approval

Review the documents in `docs/`, confirm business terms (especially schedule conflicts, log eligibility, reports, and archive policy), then freeze the first API contract. No feature implementation begins before approval.

### Phase 1 — Foundation

Create the monorepo folders, local MySQL/Docker tooling, environment templates, central SQL migration runner, code quality tools, CI, canonical OpenAPI skeleton, and shared contract test harness.

### Phase 2 — Identity and access

Implement migrations for users/tokens, admin seed, Express/FastAPI authentication, refresh rotation, RBAC, frontend sign-in/protected routes, and equivalent integration tests.

### Phase 3 — Master data

Implement staff, courses, modules, and assignments end-to-end in both backends and React. Add archive behavior, filtering, pagination, and audit-friendly validations.

### Phase 4 — Schedule planning and import

Implement manual schedule CRUD and conflict protection. Add Excel parsing, staging/import previews, row-level validation, correction/retry behavior, and transactional commit.

### Phase 5 — Daily-log workflow

Implement dashboards, staff schedule views, draft/edit/delete eligibility, submission, approval/rejection remarks, resubmission, attachments, and review-event history.

### Phase 6 — Reporting and hardening

Implement reports, exports if approved, observability, security hardening, backup/restore rehearsal, performance indexing, accessibility/responsive UI review, and production deployment runbooks.

## Detailed backlog

| ID | Priority | Work item | Acceptance criteria |
| --- | --- | --- | --- |
| ARCH-01 | P0 | Approve requirements and vocabulary | Roles, log states, deletion, report definitions confirmed. |
| ARCH-02 | P0 | Create canonical OpenAPI contract | Both services validate/generate docs from matching operations/schemas. |
| DB-01 | P0 | Establish Flyway SQL migration pipeline | Empty database reaches same schema in local, CI, and staging. |
| DB-02 | P0 | Add core integrity constraints/indexes | Invalid references and duplicate business keys are rejected. |
| INF-01 | P0 | Add environment/config templates | No secret is committed; startup fails clearly for missing required config. |
| QA-01 | P0 | Build contract test matrix | The same suite passes against Express and FastAPI. |
| AUTH-01 | P0 | Implement login/refresh/logout/me | Tokens rotate, logout revokes, disabled user cannot authenticate. |
| AUTH-02 | P0 | Add RBAC/ownership guards | Staff cannot access or alter other staff data. |
| WEB-01 | P0 | Configure React API selection | A single `VITE_API_BASE_URL` selects one backend; no dual requests. |
| STAFF-01 | P1 | Admin staff management | CRUD/archive, validation, and password setup work in both APIs. |
| COURSE-01 | P1 | Course/module management | Module course ownership and archive rules are enforced. |
| ASSIGN-01 | P1 | Staff assignment management | Effective dates and course/module consistency are validated. |
| SCHED-01 | P1 | Manual schedules | Overlap checks, authorization, and assignment validation are transactional. |
| SCHED-02 | P1 | Excel import staging/validation | Invalid rows are visible with actionable errors before commit. |
| SCHED-03 | P1 | Excel import commit | Selected valid rows are inserted atomically; conflicts roll back. |
| LOG-01 | P1 | Staff daily-log CRUD | Eligibility, ownership, versioning, and status restrictions are enforced. |
| LOG-02 | P1 | Review and resubmission | Decision remarks/history exist; rejected logs can be corrected and resubmitted. |
| WEB-02 | P1 | Staff workspace | Dashboard, today view, schedules, assignments, and log UX work responsively. |
| WEB-03 | P1 | Coordinator workspace | Management screens, import preview, review queue, and filters are usable. |
| REPORT-01 | P2 | Workload report | Planned vs actual hours aggregate correctly for selected period. |
| REPORT-02 | P2 | Tracking/pending/completion reports | Numbers match fixture data and filters/export requirements. |
| SEC-01 | P1 | Upload security | Limits, workbook validation, safe storage, and authorization are tested. |
| OPS-01 | P1 | Observability | Health/readiness, request IDs, safe structured logs, and alertable errors exist. |
| PERF-01 | P2 | Performance testing/tuning | Target list/report queries meet agreed p95 response goal on representative data. |
| REL-01 | P1 | Release readiness | Backups restored successfully; migration and rollback playbooks reviewed. |

## Definition of done for each feature

- Migration and rollback/compatibility considerations documented.
- Express and FastAPI endpoint implementations pass identical contract tests.
- Authorization, validation, error responses, and transaction behavior covered by integration tests.
- React uses only the configured API base URL and handles loading, empty, error, and permission states.
- API/OpenAPI documentation and relevant runbook notes updated.
- Code review confirms secrets are absent and sensitive values are redacted from logs.

## Suggested first implementation slice after approval

Start with Phase 1 and a thin Phase 2 vertical slice: database migrations for users/staff profiles/refresh tokens; authentication endpoints in both APIs; a React login page; `/auth/me`; and parity tests. This establishes the shared database, security model, API selection, and test discipline before business modules add complexity.
