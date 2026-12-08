-- Sunbeam Course Management System: fresh local MySQL 8.0+ database setup
-- Run once in MySQL Workbench or with: SOURCE /absolute/path/to/this/file.sql;
-- This script does not drop or overwrite an existing database.

CREATE DATABASE IF NOT EXISTS sunbeam
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_0900_ai_ci;

USE sunbeam;

CREATE TABLE roles (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    code VARCHAR(32) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(255) NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uq_roles_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE users (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    role_id BIGINT UNSIGNED NOT NULL,
    email VARCHAR(254) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at DATETIME(6) NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uq_users_email (email),
    KEY ix_users_role_active (role_id, is_active),
    CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE staff (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    employee_code VARCHAR(50) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(30) NULL,
    designation VARCHAR(120) NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uq_staff_user (user_id),
    UNIQUE KEY uq_staff_employee_code (employee_code),
    KEY ix_staff_active_name (is_active, last_name, first_name),
    CONSTRAINT fk_staff_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE courses (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status ENUM('PLANNED', 'ACTIVE', 'COMPLETED', 'ARCHIVED') NOT NULL DEFAULT 'PLANNED',
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uq_courses_code (code),
    KEY ix_courses_status_dates (status, start_date, end_date),
    CONSTRAINT chk_courses_date_range CHECK (end_date >= start_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE modules (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    course_id BIGINT UNSIGNED NOT NULL,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT NULL,
    planned_hours DECIMAL(6,2) NOT NULL DEFAULT 0.00,
    sequence_no SMALLINT UNSIGNED NOT NULL DEFAULT 1,
    status ENUM('PLANNED', 'ACTIVE', 'COMPLETED', 'ARCHIVED') NOT NULL DEFAULT 'PLANNED',
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uq_modules_course_code (course_id, code),
    UNIQUE KEY uq_modules_id_course (id, course_id),
    KEY ix_modules_course_status_sequence (course_id, status, sequence_no),
    CONSTRAINT chk_modules_planned_hours CHECK (planned_hours >= 0),
    CONSTRAINT fk_modules_course FOREIGN KEY (course_id) REFERENCES courses (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE course_staff (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    staff_id BIGINT UNSIGNED NOT NULL,
    course_id BIGINT UNSIGNED NOT NULL,
    module_id BIGINT UNSIGNED NULL,
    module_id_for_unique BIGINT UNSIGNED GENERATED ALWAYS AS (IFNULL(module_id, 0)) STORED,
    assigned_from DATE NOT NULL,
    assigned_to DATE NULL,
    assignment_role VARCHAR(100) NOT NULL DEFAULT 'INSTRUCTOR',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uq_course_staff_effective (staff_id, course_id, module_id_for_unique, assigned_from),
    KEY ix_course_staff_staff_active_dates (staff_id, is_active, assigned_from, assigned_to),
    KEY ix_course_staff_course_module_active (course_id, module_id, is_active),
    CONSTRAINT chk_course_staff_date_range CHECK (assigned_to IS NULL OR assigned_to >= assigned_from),
    CONSTRAINT fk_course_staff_staff FOREIGN KEY (staff_id) REFERENCES staff (id),
    CONSTRAINT fk_course_staff_course FOREIGN KEY (course_id) REFERENCES courses (id),
    CONSTRAINT fk_course_staff_module_course FOREIGN KEY (module_id, course_id)
        REFERENCES modules (id, course_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE schedules (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    course_staff_id BIGINT UNSIGNED NOT NULL,
    starts_at DATETIME(6) NOT NULL,
    ends_at DATETIME(6) NOT NULL,
    location VARCHAR(200) NULL,
    session_type ENUM('LECTURE', 'LAB', 'WORKSHOP', 'MEETING', 'OTHER') NOT NULL DEFAULT 'LECTURE',
    status ENUM('SCHEDULED', 'CANCELLED', 'COMPLETED') NOT NULL DEFAULT 'SCHEDULED',
    source ENUM('MANUAL', 'IMPORT') NOT NULL DEFAULT 'MANUAL',
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY ix_schedules_assignment_start (course_staff_id, starts_at),
    KEY ix_schedules_status_start (status, starts_at),
    CONSTRAINT chk_schedules_time_range CHECK (ends_at > starts_at),
    CONSTRAINT fk_schedules_course_staff FOREIGN KEY (course_staff_id) REFERENCES course_staff (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE daily_logs (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    schedule_id BIGINT UNSIGNED NOT NULL,
    staff_id BIGINT UNSIGNED NOT NULL,
    work_date DATE NOT NULL,
    actual_hours DECIMAL(5,2) NOT NULL,
    work_description TEXT NOT NULL,
    status ENUM('DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'DRAFT',
    submitted_at DATETIME(6) NULL,
    approved_at DATETIME(6) NULL,
    version INT UNSIGNED NOT NULL DEFAULT 1,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uq_daily_logs_schedule_date (schedule_id, work_date),
    KEY ix_daily_logs_staff_date (staff_id, work_date),
    KEY ix_daily_logs_status_date (status, work_date),
    CONSTRAINT chk_daily_logs_actual_hours CHECK (actual_hours > 0 AND actual_hours <= 24),
    CONSTRAINT fk_daily_logs_schedule FOREIGN KEY (schedule_id) REFERENCES schedules (id),
    CONSTRAINT fk_daily_logs_staff FOREIGN KEY (staff_id) REFERENCES staff (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE log_approvals (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    daily_log_id BIGINT UNSIGNED NOT NULL,
    approved_by_user_id BIGINT UNSIGNED NOT NULL,
    decision ENUM('APPROVED', 'REJECTED') NOT NULL,
    remark TEXT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY ix_log_approvals_log_created (daily_log_id, created_at),
    KEY ix_log_approvals_approver_created (approved_by_user_id, created_at),
    CONSTRAINT chk_log_approvals_rejection_remark CHECK (decision <> 'REJECTED' OR CHAR_LENGTH(TRIM(remark)) > 0),
    CONSTRAINT fk_log_approvals_daily_log FOREIGN KEY (daily_log_id) REFERENCES daily_logs (id),
    CONSTRAINT fk_log_approvals_approver FOREIGN KEY (approved_by_user_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE schedule_imports (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    uploaded_by_user_id BIGINT UNSIGNED NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    status ENUM('UPLOADED', 'VALIDATED', 'COMMITTED', 'FAILED') NOT NULL DEFAULT 'UPLOADED',
    total_rows INT UNSIGNED NOT NULL DEFAULT 0,
    valid_rows INT UNSIGNED NOT NULL DEFAULT 0,
    invalid_rows INT UNSIGNED NOT NULL DEFAULT 0,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY ix_schedule_imports_status_created (status, created_at),
    CONSTRAINT fk_schedule_imports_user FOREIGN KEY (uploaded_by_user_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE schedule_import_rows (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    schedule_import_id BIGINT UNSIGNED NOT NULL,
    row_number INT UNSIGNED NOT NULL,
    assignment_id BIGINT UNSIGNED NULL,
    starts_at DATETIME(6) NULL,
    ends_at DATETIME(6) NULL,
    location VARCHAR(200) NULL,
    session_type VARCHAR(20) NULL,
    is_valid BOOLEAN NOT NULL DEFAULT FALSE,
    validation_errors JSON NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uq_schedule_import_rows_import_row (schedule_import_id, row_number),
    KEY ix_schedule_import_rows_import_valid (schedule_import_id, is_valid),
    CONSTRAINT fk_schedule_import_rows_import FOREIGN KEY (schedule_import_id) REFERENCES schedule_imports (id) ON DELETE CASCADE,
    CONSTRAINT fk_schedule_import_rows_assignment FOREIGN KEY (assignment_id) REFERENCES course_staff (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Development accounts only. Both temporary passwords are: password
-- Replace these accounts/passwords before deploying outside local development.
INSERT INTO roles (code, name, description) VALUES
    ('ADMIN', 'Course Coordinator', 'Manages staff, courses, schedules, logs, and reports.'),
    ('STAFF', 'Staff Member', 'Views assignments and submits daily logs.');

INSERT INTO users (role_id, email, password_hash, is_active)
SELECT id, 'admin@sunbeam.local', '$2b$10$1XILBEAcq.QYDAUktv5mgebOtWFlp1A1F2TFUMS7nu9/7RsiLEsTy', TRUE
FROM roles WHERE code = 'ADMIN';

INSERT INTO users (role_id, email, password_hash, is_active)
SELECT id, 'staff@sunbeam.local', '$2b$10$1XILBEAcq.QYDAUktv5mgebOtWFlp1A1F2TFUMS7nu9/7RsiLEsTy', TRUE
FROM roles WHERE code = 'STAFF';

INSERT INTO staff (user_id, employee_code, first_name, last_name, designation, is_active)
SELECT id, 'SUN-STAFF-001', 'Demo', 'Staff', 'Instructor', TRUE
FROM users WHERE email = 'staff@sunbeam.local';
