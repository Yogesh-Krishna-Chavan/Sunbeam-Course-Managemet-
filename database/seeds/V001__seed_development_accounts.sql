-- DEVELOPMENT ONLY: this file is intentionally separate from production migrations.
-- The hash below is bcrypt (cost 10) for the temporary password `password`.
-- Change both credentials immediately if this seed is used outside local development.

INSERT INTO roles (code, name, description)
VALUES
    ('ADMIN', 'Course Coordinator', 'Manages staff, courses, schedules, logs, and reports.'),
    ('STAFF', 'Staff Member', 'Views assignments and submits daily logs.')
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    description = VALUES(description);

INSERT INTO users (role_id, email, password_hash, is_active)
SELECT id, 'admin@sunbeam.local', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', TRUE
FROM roles WHERE code = 'ADMIN'
ON DUPLICATE KEY UPDATE
    role_id = VALUES(role_id),
    password_hash = VALUES(password_hash),
    is_active = TRUE;

INSERT INTO users (role_id, email, password_hash, is_active)
SELECT id, 'staff@sunbeam.local', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', TRUE
FROM roles WHERE code = 'STAFF'
ON DUPLICATE KEY UPDATE
    role_id = VALUES(role_id),
    password_hash = VALUES(password_hash),
    is_active = TRUE;

INSERT INTO staff (user_id, employee_code, first_name, last_name, designation, is_active)
SELECT id, 'SUN-STAFF-001', 'Demo', 'Staff', 'Instructor', TRUE
FROM users WHERE email = 'staff@sunbeam.local'
ON DUPLICATE KEY UPDATE
    first_name = VALUES(first_name),
    last_name = VALUES(last_name),
    designation = VALUES(designation),
    is_active = TRUE;
