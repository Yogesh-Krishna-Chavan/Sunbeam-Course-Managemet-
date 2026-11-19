-- Shared import staging tables. Apply through the central migration runner.
CREATE TABLE schedule_imports (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    uploaded_by_user_id BIGINT UNSIGNED NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    status ENUM('UPLOADED','VALIDATED','COMMITTED','FAILED') NOT NULL DEFAULT 'UPLOADED',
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
