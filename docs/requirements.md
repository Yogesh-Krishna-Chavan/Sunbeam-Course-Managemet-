# Sunbeam Course Management System — Requirements

## Purpose

Sunbeam is a role-based course delivery and staff-work tracking system. Course Coordinators (administrators) plan delivery, assign teaching work, validate staff activity logs, and report progress. Staff members see their assigned work and record delivery activity for verification.

The system has one React client and two interchangeable REST API implementations: Express/Node.js and FastAPI/Python. Both use the same MySQL database and must behave equivalently.

## Roles

| Role | Responsibilities |
| --- | --- |
| `ADMIN` | Manage staff, courses, modules, assignments, schedules, logs, and reports. |
| `STAFF` | See own assignments/schedules and manage own daily logs within the allowed workflow. |

An initial coordinator account is provisioned through a controlled seed process, never through a public registration endpoint.

## Functional requirements

### Coordinator capabilities

- Create, view, update, deactivate, and reactivate staff accounts.
- Create, view, update, archive, and restore courses and modules.
- Assign one or more staff members to a course and optionally constrain the assignment to a module.
- Create schedules manually and import them from Excel files.
- Preview import rows, report row-level validation failures, and commit only approved valid rows.
- View logs by date, staff member, course, module, and approval state.
- Approve or reject submitted logs, recording an immutable decision remark.
- Produce workload, course-tracking, pending-log, and completion reports.

### Staff capabilities

- Authenticate and access a personal dashboard.
- View today's work, upcoming schedule, assignments, courses, and modules.
- Create draft daily logs for assigned scheduled work.
- Edit or delete only their own eligible draft/rejected logs; submitted and approved logs are immutable to staff.
- Submit a log for coordinator verification.
- See approval results and resubmit rejected logs after correction.

## Log lifecycle

`DRAFT → SUBMITTED → APPROVED`

`DRAFT → SUBMITTED → REJECTED → DRAFT → SUBMITTED`

Only coordinators may approve/reject submitted logs. A rejected log retains its rejection history; resubmission starts a new review event. Approved logs are final unless a future, explicitly designed correction workflow is added.

## Non-functional requirements

- Equivalent endpoint behavior, validation rules, response envelopes, pagination, and status codes in both APIs.
- MySQL is the system of record. Database schema changes are created and applied only by the centralized migration project.
- Access tokens are short-lived JWTs; refresh tokens are rotated, stored hashed, and revocable.
- Passwords are never stored or logged in plain text.
- Every mutation is validated server-side and important multi-row writes run in database transactions.
- All secrets and connection values come from environment variables; `.env` files are local-only.
- APIs expose OpenAPI documentation and health/readiness checks.
- Uploads are size/type restricted and never trusted solely by their filename or MIME type.

## Assumptions for first release

- One organization and one time zone are configured per deployment.
- Courses have a planned date range; modules belong to exactly one course.
- A schedule represents one staff member teaching one module in a course during a time window.
- Daily logs record actual work against a scheduled assignment, with hours, description, date, and optional evidence/attachment metadata.
- Soft deletion/archival preserves reporting history.

## Out of scope for the first release

- Student enrollment, attendance, grading, learning content, billing, and payroll.
- Multi-tenant organization isolation.
- Live real-time notifications. Email/in-app notifications can be introduced after the core workflow is stable.
