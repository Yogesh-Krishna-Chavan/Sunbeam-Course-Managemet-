# Database Design

## ER diagram

```mermaid
erDiagram
  USERS ||--o{ REFRESH_TOKENS : owns
  USERS ||--|| STAFF : has
  STAFF ||--o{ COURSE_STAFF : receives
  COURSES ||--o{ MODULES : contains
  COURSES ||--o{ COURSE_STAFF : has
  MODULES o|--o{ COURSE_STAFF : scopes
  COURSE_STAFF ||--o{ SCHEDULES : enables
  SCHEDULE_IMPORTS ||--o{ SCHEDULE_IMPORT_ROWS : contains
  SCHEDULES ||--o{ DAILY_LOGS : records
  USERS ||--o{ DAILY_LOGS : writes
  DAILY_LOGS ||--o{ LOG_REVIEW_EVENTS : has
  USERS ||--o{ LOG_REVIEW_EVENTS : reviews
  DAILY_LOGS ||--o{ LOG_ATTACHMENTS : includes
```

## Tables

All primary keys are `BIGINT UNSIGNED` auto-increment keys. All business tables include `created_at`, `updated_at` (`DATETIME(6)` UTC), and appropriate indexes. User-visible archival uses `archived_at`/`is_active` rather than destructive deletion.

| Table | Key columns and purpose |
| --- | --- |
| `users` | `id`, `email` (unique), `password_hash`, `role` (`ADMIN`, `STAFF`), `is_active`, `last_login_at`. Identity and authorization source. |
| `staff` | `id`, `user_id` (unique FK), `employee_code` (unique), `first_name`, `last_name`, `phone`, `designation`. Profile for a staff user. |
| `refresh_tokens` | `id`, `user_id`, `token_hash` (unique), `expires_at`, `revoked_at`, `replaced_by_id`. Session/revocation support. |
| `courses` | `id`, `code` (unique), `name`, `description`, `start_date`, `end_date`, `status` (`PLANNED`, `ACTIVE`, `COMPLETED`, `ARCHIVED`). |
| `modules` | `id`, `course_id`, `code`, `name`, `description`, `planned_hours`, `sequence_no`, `status`. Unique `(course_id, code)`. |
| `course_staff` | `id`, `staff_id`, `course_id`, nullable `module_id`, `assigned_from`, `assigned_to`, `assignment_role`, `is_active`. A null module means a course-wide assignment. |
| `schedules` | `id`, `course_staff_id`, `starts_at`, `ends_at`, `location`, `session_type`, `status`, `source` (`MANUAL`, `IMPORT`). Course/module/staff are derived through its assignment. |
| `schedule_imports` | `id`, `original_filename`, `storage_key`, `uploaded_by_user_id`, `status` (`UPLOADED`, `VALIDATED`, `COMMITTED`, `FAILED`), counts, `committed_at`. |
| `schedule_import_rows` | `id`, `import_id`, `row_number`, raw normalized values/JSON, `validation_status`, validation errors JSON, nullable `schedule_id`. Unique `(import_id, row_number)`. |
| `daily_logs` | `id`, `schedule_id`, `staff_id`, `work_date`, `actual_hours`, `work_description`, `status` (`DRAFT`, `SUBMITTED`, `APPROVED`, `REJECTED`), `submitted_at`, `approved_at`, `version`. Unique `(schedule_id, work_date)` for one primary log per scheduled session/day. |
| `log_approvals` | `id`, `daily_log_id`, `approved_by_user_id`, `decision` (`APPROVED`, `REJECTED`), nullable `remark`, `created_at`. Append-only review audit trail. |
| `log_attachments` | `id`, `daily_log_id`, `storage_key`, `original_filename`, `content_type`, `size_bytes`, `uploaded_by_user_id`. Never store file binary in this table. |
| `schema_migrations` | Tool-owned migration version/checksum/audit table. No application writes. |

## Relationship and integrity rules

- `modules.course_id` is mandatory; a module cannot belong to multiple courses.
- `course_staff.module_id`, when present, must reference a module belonging to its `course_id`; the composite foreign key enforces this.
- A schedule must point to an active effective assignment, and `starts_at < ends_at`.
- Prevent conflicting active schedules for the same staff/time range. MySQL lacks native exclusion constraints, so validate within a transaction using indexed range queries; lock relevant rows with `SELECT ... FOR UPDATE`.
- Daily log staff identity must equal the staff identity resolved from the schedule assignment. Its date must be consistent with the scheduled date under the deployment time zone.
- Use `DECIMAL(5,2)` for `actual_hours`, never floating point; validate a sensible positive upper bound.
- Optimistic locking uses `daily_logs.version` for edits and review actions to avoid lost updates.

## Reporting sources

Reports are query views/services over normalized tables, not hand-maintained report tables. Add indexed database views only after measured need. Useful indexes include schedules by `(course_staff_id, starts_at)`, logs by `(status, work_date)`, logs by `(staff_id, work_date)`, and assignments by active date range.

## Migration policy

`database/migrations` is the sole schema history. Use forward-only, numbered SQL migrations (recommended naming: `V001__initial_schema.sql`) and deterministic seed files for local development. Migrations run in CI and deployment once, never at API startup. Use expand/migrate/contract changes for zero-downtime releases.
